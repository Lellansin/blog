---
title: "Why Node.js vm.runInContext({ timeout }) Dropped QPS by 6.7× on Kubernetes: From a 60s Repro to C++ Watchdog Internals"
description: "Investigating nodejs/node#52261 in March 2024: running empty code with vm.runInContext('', ctx, { timeout: 300 }) collapsed to 15 QPS and <10% CPU on a Linux 5.4 Kubernetes pod—tracing the root cause into node_watchdog.cc's synchronous uv_thread_create and uv_thread_join."
date: 2024-03-29T17:00:00+08:00
permalink: "/en/2024/03/29/nodejs-vm-timeout-perf-watchdog/"
lang: "en"
translationKey: "nodejs-vm-timeout-perf-watchdog"
categories: ["NodeJS", "Engineering"]
tags: ["Node.js", "V8", "libuv", "Kubernetes", "Performance", "C++"]
---

In March 2024, while debugging a bizarre throughput gap in production Node.js services, we ran into a head-scratching anomaly: **the exact same Docker image running on two CPU-overcommitted Kubernetes clusters differed in throughput by 6.7×—and on the slow cluster, CPU utilization never even crossed 10%.**

I narrowed it down to a minimal reproduction, filed it upstream as [`nodejs/node#52261`](https://github.com/nodejs/node/issues/52261), and traced the mechanism straight through Node.js `v20.10.0`'s C++ `node_contextify.cc` and `node_watchdog.cc`. Here is the complete breakdown.

![Node.js v20.10.0 vm.runInContext({ timeout: 300 }) Across K8s Clusters](/images/nodejs-vm-timeout-perf/vm-timeout-comparison-en.png)

---

## 1. Minimal Reproduction: Even Empty Code Collapses to 15 QPS

Stripping away all application code left a 15-line Node.js `v20.10.0` server running an **empty string** in an **empty context**—with `{ timeout: 300 }`:

```javascript
const { runInContext, createContext } = require('vm');
const http = require('http');

const context = createContext({});
const server = http.createServer(async (req, res) => {
  await runInContext(
    ``, // empty code
    context, // empty context
    {
      timeout: 300, // default timeout
    },
  );
  res.write('Hello, World!\n');
  res.end();
});

server.listen(8080, () => {
  console.log('Server is running on http://localhost:8080');
});
```

Packaged into a reproducible container (`docker run -it lellansin/test-vm-scripts:0.1`) running `ab -n1000 -c100 http://localhost:8080/`, the two clusters diverged dramatically:

| Metric | Affected Pod (Cluster A) | Healthy Pod (Cluster B) |
| --- | --- | --- |
| **Kernel** | `Linux 5.4.247-162.350.amzn2.x86_64` | `Linux 5.10.184-175.731.amzn2.x86_64` |
| **Cluster CPU Config** | CPU Overcommit | CPU Overcommit |
| **Total Time (1,000 reqs)** | **60 s** | **10 s** (6× faster) |
| **Measured QPS** | **15 req/s** | **100 req/s** (6.7× higher) |
| **CPU Utilization** | **< 10%** | **Up to 100%** |
| **OS Threads (`ps -eLf`)** | **Stuck flat at 11** | **Scales 11 → 28** |

Low CPU (< 10%) combined with flat thread count (`11`) strongly suggested the Node.js main thread was **blocked waiting on kernel scheduling or thread teardown**, not burning CPU.

---

## 2. Upgrading to `v20.12.0` Masked It—Why?

On March 26, 2024, Node.js shipped **`v20.12.0`**, which included `vm: fix V8 compilation cache support for vm.Script`. Upgrading from `v20.10.0` to `v20.12.0` immediately restored throughput—but hitting the V8 compilation cache felt like a workaround rather than the root cause of why `{ timeout }` alone hurt so badly.

---

## 3. Inside Node.js C++ Source: The Synchronous `Watchdog` Tax

In [`src/node_contextify.cc#L1081`](https://github.com/nodejs/node/blob/v20.10.0/src/node_contextify.cc#L1081), passing `timeout != -1` stack-allocates a `node::Watchdog` around every single `script->Run(context)` call:

```cpp
// src/node_watchdog.cc (Node.js v20.10.0)
Watchdog::Watchdog(v8::Isolate* isolate, uint64_t ms, bool* timed_out)
    : isolate_(isolate), timed_out_(timed_out) {
  uv_loop_init(&loop_);
  uv_async_init(&loop_, &async_, [](uv_async_t* signal) {
    Watchdog* w = ContainerOf(&Watchdog::async_, signal);
    uv_stop(&w->loop_);
  });
  uv_timer_init(&loop_, &timer_);
  uv_timer_start(&timer_, &Watchdog::Timer, ms, 0);

  // Spawns a brand-new OS thread on EVERY call!
  uv_thread_create(&thread_, &Watchdog::Run, this);
}

Watchdog::~Watchdog() {
  uv_async_send(&async_);
  // Synchronously blocks the JS main thread until the Watchdog exits!
  uv_thread_join(&thread_);

  uv_close(reinterpret_cast<uv_handle_t*>(&async_), nullptr);
  uv_run(&loop_, UV_RUN_DEFAULT);
  CheckedUvLoopClose(&loop_);
}
```

```mermaid
sequenceDiagram
  participant Main as Node.js Main Thread (Event Loop)
  participant Kernel as Linux Scheduler / CFS Quota
  participant WD as Ephemeral Watchdog Thread

  Main->>Kernel: 1. uv_loop_init + uv_thread_create (per request)
  Kernel-->>WD: Wait for scheduler slice to wake thread
  Main->>Main: 2. script->Run() (empty script, microseconds)
  Main->>WD: 3. ~Watchdog(): uv_async_send(&async_)
  Main->>Main: 4. Block synchronously in uv_thread_join(&thread_)!
  Note over Main: Main event loop stalls; CPU stays < 10%
  WD->>WD: Enter uv_run -> handle async -> exit thread
  WD-->>Main: 5. join returns; next HTTP request proceeds
```

Even when `script->Run()` finishes in microseconds, the main JS event loop blocks synchronously in `uv_thread_join` until the kernel schedules the newly created Watchdog thread, runs its `uv_loop`, processes `uv_async_send`, and exits. At 15 QPS, each create-and-join cycle stalled for **~60 ms** on the affected Linux 5.4 pod.

---

## 4. Standalone C++ libuv Control Experiment

To isolate whether raw `pthread_create` + `uv_loop` alone was slow on Linux 5.4, I ran a standalone C++ program spawning 10 libuv timer threads across both clusters—and observed negligible difference between them. That narrowed the culprit to the **compound interaction** inside Node.js between rapid main-thread `uv_thread_create`/`uv_thread_join`, V8 background compilation threads, and Linux 5.4 CFS container bandwidth throttling under CPU overcommit (consistent with `ps -eLf` staying pinned at 11 threads on 5.4 vs. scaling to 28 on 5.10).

---

## 5. Production Recommendations for Node.js `vm`

1. **Never treat `vm` `{ timeout }` as free on hot paths**: every call spins up and synchronously joins an OS thread and `uv_loop` on the main event loop.
2. **Precompile `new vm.Script(code)` and run Node.js `v20.12.0+`**: avoid recompiling source strings per request and ensure V8 compilation cache support is active.
3. **Move untrusted/timeout-guarded execution off the main event loop**: use a `worker_threads` pool, subprocesses, or `isolated-vm` instead of blocking HTTP workers in `Watchdog::~Watchdog()`.
4. **Watch kernel & CFS throttling when CPU is low yet QPS collapses**: pair `ps -eLf` thread counts with `cpu.stat` (`nr_throttled`) whenever throughput tanks without CPU saturation.
