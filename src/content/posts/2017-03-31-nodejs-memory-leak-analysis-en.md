---
title: "How to Analyze Memory Leaks in Node.js"
description: "A practical deep dive into V8 garbage collection, common Node.js memory leak patterns (globals, closures, EventEmitter keepAlive sockets), heap snapshot diffing with heapdump, and V8 closure Context internals."
date: 2017-03-31T15:56:24+08:00
permalink: "/en/2017/03/31/how-to-analyze-memory-leaks-in-nodejs/"
lang: "en"
translationKey: "nodejs-memory-leak-analysis"
categories: ["NodeJS"]
tags: ["Node.js", "V8", "Memory Leak"]
---

A **memory leak** occurs when a program accidentally fails to release memory that is no longer needed. When a leak happens on a hot code path, retained garbage steadily accumulates, degrading server latency until the process hits a memory limit (either V8's heap cap or system RAM) and crashes.

In traditional C/C++, leaks stem from forgotten `free()` calls or dangling pointers. Managed runtimes like Java and JavaScript relieve developers of manual memory management through **Garbage Collection (GC)**—yet GC does **not** make memory leaks impossible. Let's walk through how leaks happen in Node.js and how to pinpoint them systematically.

## Garbage Collection in Node.js (V8)

Node.js executes JavaScript on V8, so Node.js GC is V8 GC. V8 decides whether an object can be reclaimed based on **reachability**:

Starting from root objects (`window` in browsers, `global` in Node.js), V8 traverses all reference chains. Any object reachable from a root is marked **live**; everything else is **unreachable** and eligible for collection.

Consequently, a memory leak in Node.js always boils down to one root cause: **objects that should have been discarded remain unintentionally reachable from a root**.

## Common Sources of Memory Leaks

### 1. Accidental Globals

```javascript
a = 10;          // undeclared variable attaches to global
global.b = 11;   // explicit global reference
```

Anything attached directly to `global` stays reachable for the lifetime of the process unless explicitly cleared.

### 2. Closures

```javascript
function out() {
  const bigData = new Buffer(100);
  inner = function () {
    void bigData;
  };
}
```

Closures retain variables from their enclosing scope. Here `inner` is accidentally attached to `global`, keeping `bigData` alive forever. In real production apps, the leaking closure is usually stored on some long-lived object reachable from a root rather than `global` directly.

### 3. Unremoved Event Listeners

Repeatedly attaching listeners to a long-lived `EventEmitter` without calling `removeListener` leaks both the listener functions and everything captured in their closures. Node.js warns you when listener counts cross the default threshold:

> `(node:2752) Warning: Possible EventEmitter memory leak detected. 11 haha listeners added. Use emitter.setMaxListeners() to increase limit`

A classic real-world example is `http.Agent` with `keepAlive: true`: because underlying sockets are reused across requests, attaching per-request listeners to a reused socket without cleaning them up leaks listeners on every request (see [nodejs/node#9268](https://github.com/nodejs/node/issues/9268)). Always match listener lifetimes to object lifetimes.

### 4. Unbounded Caches & CPU Starvation

- **Unbounded in-memory caches**: Plain objects or `Map`s used as caches without an LRU/size cap will grow indefinitely.
- **CPU-heavy synchronous work**: Because Node.js runs JavaScript on a single thread, long synchronous computations block request processing, causing incoming requests and buffers to pile up in memory.

## Pinpointing a Memory Leak

### Step 1: Reproduce the Leak

1. **Deterministic leaks**: Reproduce locally or in staging by replaying typical traffic.
2. **Intermittent leaks**: Usually triggered by edge-case inputs. If logs can't isolate the trigger, capture heap snapshots in production—keeping in mind that writing a heap snapshot is CPU-intensive and briefly pauses the event loop.

Tools like [`heapdump`](https://github.com/bnoordhuis/node-heapdump) capture clean V8 `.heapsnapshot` files that you can inspect and diff in Chrome DevTools (`Memory` / `Profiles` tab).

### Step 2: Capture Heap Snapshots

Trigger `gc()` (available when starting Node with `--expose-gc`) before taking snapshots to filter out short-lived noise:

```javascript
const heapdump = require('heapdump');

const save = function () {
  gc();
  heapdump.writeSnapshot('./' + Date.now() + '.heapsnapshot');
};
```

On Unix/Linux systems, `heapdump` also lets you trigger snapshots on demand via `SIGUSR2`:

```bash
kill -USR2 <pid>
```

**Pro tip**: Take **3 snapshots**—one baseline before traffic, one after a small batch of requests, and one after sustained traffic—then compare Snapshot 2 vs. Snapshot 3 so one-time initialization allocations don't clutter the diff.

### Step 3: Diff Snapshots to Find the Retainer

Consider this minimal reproduction of a subtle production leak we encountered:

```javascript
const { EventEmitter } = require('events');
const heapdump = require('heapdump');

global.test = new EventEmitter();
heapdump.writeSnapshot('./' + Date.now() + '.heapsnapshot');

function run3() {
  const innerData = new Buffer(100);
  const outClosure3 = function () {
    void innerData;
  };
  test.on('error', () => {
    console.log('error');
  });
  outClosure3();
}

for (let i = 0; i < 10; i++) {
  run3();
}
gc();

heapdump.writeSnapshot('./' + Date.now() + '.heapsnapshot');
```

Running `node --expose-gc index.js` produces two snapshots. Comparing them in DevTools reveals three steadily growing entries (`Delta > 0`): **closures**, **Context objects**, and **Buffers**.

Wait—look closely at the code: the `error` listener (`() => console.log('error')`) **does not even reference `innerData`!** So why is it retaining `innerData`?!

## Deep Dive: V8's Shared Closure Context Rule

The surprise above comes from how V8 allocates internal `Context` objects for closures:

```javascript
class Test {}
global.test = new Test();

function run5(bigData) {
  const innerData = new Buffer(100);

  // Referenced by a nested closure -> V8 creates context1 holding { bigData, innerData }.
  // Every function created inside run5 binds to context1!

  test.outClosure5 = function () {
    void bigData;
    const closureData = new Buffer(100);

    // Referenced by a nested closure -> V8 creates context2 (previous -> context1).
    // Every function created inside outClosure5 binds to context2!

    test.innerClosure5 = function () {
      void innerData;
    };
    test.innerClosure5_1 = function () {
      void closureData;
    };
  };

  test.outClosure5_1 = function () {
    // Even this empty function shares context1!
  };

  test.outClosure5();
}

run5(new Buffer(1000));
```

Here is the rule V8 uses:

> Whenever any variable in a function scope is captured by a closure, V8 allocates a **single shared `Context` object** for that scope (linking its `previous` pointer to the parent scope's `Context` if one exists). **All** nested functions created inside that scope share a reference to that same `Context`.

Because `outClosure3` captured `innerData`, `run3`'s shared `Context` held onto `innerData`—and because the `error` event listener was created in the same scope and stayed registered on `global.test`, it kept the entire `Context` (including `innerData`) alive!

*(Verified across V8 builds in Node.js v6.2.2, v6.10.1, and v7.7.1; see [node_closure_test](https://github.com/wangdashuaihenshuai/node_closure_test) for runnable experiments.)*

## Practical Guidelines to Prevent Leaks

1. **Lint strictly with ESLint** to catch accidental globals at build time.
2. **Keep closures simple and explicit**: Know what each closure captures, avoid unnecessarily wide scopes holding large buffers alongside long-lived callbacks, and null out references when done.
3. **Pair lifecycle hooks**: For classes that register event listeners or timers, pair an `init()` setup method with an explicit `destroy()` teardown method that removes every listener and frees resources.

---

*Note: Originally published by the Ele.me Frontend Node Team—drafted by [@wangdashuai](https://github.com/wangdashuaihenshuai) and edited/curated by [@lellansin](https://github.com/Lellansin).*
