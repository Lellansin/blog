---
title: "K8s 下 Node.js vm.runInContext 加了 timeout 性能暴跌 6 倍排查：从 60 秒复现到 C++ Watchdog 源码分析"
description: "记录 2024 年 3 月排查的一起 Node.js v20.10.0 线上诡异性能问题（nodejs/node#52261）：仅执行空代码加 { timeout: 300 }，在 Linux 5.4 K8s 集群下 QPS 跌至 15、CPU 却不到 10%，顺着 C++ Watchdog 源码与 libuv 对照实验层层剖析根因。"
date: 2024-03-29T17:00:00+08:00
permalink: "/2024/03/29/nodejs-vm-timeout-perf-watchdog/"
lang: "zh"
translationKey: "nodejs-vm-timeout-perf-watchdog"
categories: ["NodeJS", "工程实践"]
tags: ["Node.js", "V8", "libuv", "Kubernetes", "性能排查", "C++"]
---

2024 年 3 月在排查线上 Node.js 服务性能差异时，我们撞上了一个非常反直觉的现象：**同一份代码、同一个 Docker 镜像，在两套都配置了 CPU Overcommit 的 K8s 集群里，吞吐竟然相差了 6.7 倍——更诡异的是，慢的那边 CPU 利用率全程不到 10%。**

排查到最后，我把最小复现案例提到了 Node.js 官方仓库（[`nodejs/node#52261`](https://github.com/nodejs/node/issues/52261)），还顺着 Node.js v20.10.0 的 C++ 源码一路追进了 `node_contextify.cc` 和 `node_watchdog.cc`。这篇笔记把完整的复现过程、对照数据、C++ 源码机理和工程规避思路记录下来。

![Node.js v20.10.0 vm.runInContext timeout 跨集群压测对比](/images/nodejs-vm-timeout-perf/vm-timeout-comparison.png)

---

## 一、最小复现：甚至只执行“空代码”就能打崩 QPS

最初我们以为是业务脚本太重或者上下文对象太大，层层剥离之后发现：**把脚本删成空字符串、上下文删成空对象，只要保留 `{ timeout: 300 }` 参数，问题就稳定必现。**

最小复现脚本（Node.js `v20.10.0`）：

```javascript
const { runInContext, createContext } = require('vm');
const http = require('http');

const context = createContext({});
const server = http.createServer(async (req, res) => {
  await runInContext(
    ``, // 空代码
    context, // 空上下文
    {
      timeout: 300, // 仅设置默认 timeout
    },
  );
  res.write('Hello, World!\n');
  res.end();
});

server.listen(8080, () => {
  console.log('Server is running on http://localhost:8080');
});
```

为了排除宿主机环境和镜像差异，我直接打了一个包含 `apache2-utils` 的复现镜像（`docker run -it lellansin/test-vm-scripts:0.1`），启动后统一执行 `ab -n1000 -c100 http://localhost:8080/`。

### 两套 K8s 集群的实测对比

| 观测指标 | 问题 Pod（Cluster A） | 正常 Pod（Cluster B） |
| --- | --- | --- |
| **内核版本** | `Linux 5.4.247-162.350.amzn2.x86_64` | `Linux 5.10.184-175.731.amzn2.x86_64` |
| **集群配置** | CPU Overcommit | CPU Overcommit |
| **1000 请求总耗时** | **60 s** | **10 s**（快 6×） |
| **实测 QPS** | **15 req/s** | **100 req/s**（高 6.7×） |
| **CPU 利用率** | **< 10%** | **可达 100%** |
| **`ps -eLf` 线程数** | **始终卡在 11** | **动态扩展 11 → 28** |

最耐人寻味的信号是最后两行：**问题机器 CPU 根本没跑满（< 10%），线程数死死停在 11**。这强烈暗示 Node.js 主线程并不是在做密集计算，而是在**同步等待某个系统资源或线程回收**。

---

## 二、第一次意外发现：升级 Node.js `v20.12.0` 好了，但只是表象

排查期间正好赶上 2024 年 3 月 26 日 Node.js 发布 **`v20.12.0`**，Release Notes 里有一条修复：`vm: fix V8 compilation cache support for vm.Script`。

实测把镜像从 `v20.10.0` 升到 `v20.12.0`，同样跑 `ab -n1000 -c100`，性能确实立刻恢复了。但我并没有停在这里——**命中 V8 编译缓存更像是绕过了触发条件（减少了后台编译与执行耗时），并不能解释“为什么加不加 `timeout` 差异这么悬殊”。**

于是我直接去翻了 Node.js `v20.10.0` 的 C++ 源码。

---

## 三、深入 Node.js C++ 源码：`timeout` 背后昂贵的 `Watchdog`

打开 [`src/node_contextify.cc#L1081`](https://github.com/nodejs/node/blob/v20.10.0/src/node_contextify.cc#L1081)，可以看到带 `timeout` 与不带 `timeout` 在 C++ 层的唯一分叉：

```cpp
// src/node_contextify.cc (Node.js v20.10.0)
if (break_on_sigint && timeout != -1) {
  Watchdog wd(env->isolate(), timeout, &timed_out);
  SigintWatchdog swd(env->isolate(), &received_signal);
  result = run();
} else if (timeout != -1) {
  Watchdog wd(env->isolate(), timeout, &timed_out);
  result = run();
} else {
  result = run();
}
```

继续点进 [`src/node_watchdog.cc`](https://github.com/nodejs/node/blob/v20.10.0/src/node_watchdog.cc)，真相一目了然——**每调用一次带 `timeout` 的 `vm.runInContext`，栈上就会同步构造并析构一个 `node::Watchdog` 对象**：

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

  // 每次调用都新建一个独立的 OS 线程！
  uv_thread_create(&thread_, &Watchdog::Run, this);
}

Watchdog::~Watchdog() {
  uv_async_send(&async_);
  // 在 JS 主线程上同步阻塞等待 Watchdog 线程彻底退出！
  uv_thread_join(&thread_);

  uv_close(reinterpret_cast<uv_handle_t*>(&async_), nullptr);
  uv_run(&loop_, UV_RUN_DEFAULT);
  CheckedUvLoopClose(&loop_);
}
```

把整个调用链画出来，就能立刻看清为什么空代码也能跑出 60 秒：

```mermaid
sequenceDiagram
  participant Main as Node.js 主线程 (单线程事件循环)
  participant Kernel as Linux 内核调度 / CFS 配额
  participant WD as 临时 Watchdog 线程

  Main->>Kernel: 1. uv_loop_init + uv_thread_create (每个请求一次)
  Kernel-->>WD: 等待调度分片唤醒新线程
  Main->>Main: 2. script->Run() (空代码，几微秒完成)
  Main->>WD: 3. ~Watchdog(): uv_async_send(&async_)
  Main->>Main: 4. 同步阻塞在 uv_thread_join(&thread_)！
  Note over Main: 此时主线程完全卡住，CPU 占用接近 0%
  WD->>WD: 进入 uv_run → 收到 async 信号 → 退出线程
  WD-->>Main: 5. join 返回，才能处理下一个 HTTP 请求
```

即便 `script->Run()` 只需要几微秒，Node.js 主线程依然必须**同步走完“创建新 OS 线程 → 等内核把新线程调度上 CPU → 等它跑进 `uv_run` 收到 `uv_async_send` 并退出 → 主线程 `uv_thread_join` 回收”的完整闭环**。

在 1000 次请求总耗时 60 秒（15 QPS）的问题 Pod 上，折算下来每一次同步 `Watchdog` 线程创建与回收的往返延迟高达 **~60 ms**——这期间主线程一直挂在 `uv_thread_join` 上睡大觉，所以 CPU 占用率自然死死压在 10% 以下。

---

## 四、用独立 C++ libuv 程序做对照实验

为了确认是不是单纯 `pthread_create` + `uv_loop` 在 Linux 5.4 上本身就慢，我专门写了一段独立的 C++ libuv 测试程序，直接在两个集群里并发创建 10 个线程各自跑 `uv_loop_init` + `uv_timer_start(100ms)` + `pthread_join`：

```cpp
void* threadFunc(void* arg) {
  ThreadData* data = static_cast<ThreadData*>(arg);
  data->loop = new uv_loop_t;
  uv_loop_init(data->loop);

  data->timed_out = false;
  uv_timer_init(data->loop, &data->timer);
  data->timer.data = data;

  uv_timer_start(&data->timer, timer_cb, 100, 0);
  uv_run(data->loop, UV_RUN_DEFAULT);

  uv_loop_close(data->loop);
  delete data->loop;
  return nullptr;
}
```

对照结果显示：**单纯跑 10 个 libuv 定时线程，两台机器并没有明显差异**。这把排查范围进一步收窄到了“Node.js 进程内主线程高频同步 `uv_thread_create / uv_thread_join` + V8 后台线程与 Linux 5.4 CFS 容器 CPU 配额调度/超卖之间的交互放大效应”——正常 Pod（Linux 5.10）上线程数能自由扩到 28、CPU 吃满 100%，而 Linux 5.4 Pod 上线程数始终锁死在 11，调度饥饿导致主线程被 `uv_thread_join` 持续拖垮。

---

## 五、给 Node.js `vm` 线上使用的几条工程建议

经过这次排查，在生产服务里使用 Node.js `vm` 模块时有四条非常实用的避坑经验：

1. **热路径慎用高频 `runInContext(..., { timeout })`**：不要把 `timeout` 当成零成本的参数。每传一次 `timeout`，C++ 层都会同步起停一整条 OS 线程 + `uv_loop`，在高 QPS HTTP 服务里会直接把单线程事件循环变成“线程创建/回收串行瓶颈”。
2. **复用编译产物 `new vm.Script(code)` 并升级至 Node.js `v20.12.0+`**：不要在请求回调里反复直接传源码字符串给 `vm.runInContext`，提前预编译 `vm.Script` 实例并确保运行时包含 V8 编译缓存修复。
3. **重隔离/需强超时控制的场景，把执行移出主事件循环**：如果确实需要对不可信脚本做严格超时与隔离，优先考虑 `worker_threads` 池化、独立子进程，或者专用的 V8 Isolate 方案（如 `isolated-vm`），不要把 `Watchdog` 的同步 `uv_thread_join` 放在 Web 主线程热路径上。
4. **K8s 节点内核与 CFS 配额同样关键**：CPU Overcommit 环境下，Linux 5.4 与 5.10 在容器 CFS 带宽节流（throttling）和多线程唤醒延迟上的行为差异非常明显，遇到“QPS 极低但 CPU 也不高”的怪现象，一定要第一时间结合 `ps -eLf`、`nr_throttled` 和系统调用阻塞点一起看。
