---
title: "nodejs process.nextTick 同步代码异步执行"
description: "原文：nodejs 官方文档链接： http://nodejs.org/api/process.html process process nexttick callback process.nextTick(callback) On the next loop around the event..."
date: 2013-08-31T10:44:00+08:00
permalink: "/2013/08/31/nodejs-process-nexttick-同步代码异步执行/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1367
---

原文：nodejs 官方文档链接：<a href="http://nodejs.org/api/process.html#process_process_nexttick_callback" target="_blank">http://nodejs.org/api/process.html#process_process_nexttick_callback</a>

<h1>process.nextTick(callback)</h1>

On the next loop around the event loop call this callback. This is not a simple alias to setTimeout(fn, 0), it's much more efficient. It typically runs before any other I/O events fire, but there are some exceptions. See process.maxTickDepth below.

在事件循环的下一次循环中调用 callback 回调函数。这不是 setTimeout(fn, 0) 函数的一个简单别名，因为它的效率高多了。该函数能在任何 I/O 事前之前调用我们的回调函数。但是这个函数在层次超过某个限制的时候，也会出现瑕疵，详细见 process.maxTickDepth。

```c
process.nextTick(function() {
    // 回调函数内容
    console.log('nextTick callback');
});
```

This is important in developing APIs where you want to give the user the chance to assign event handlers after an object has been constructed, but before any I/O has occurred.

如果你想要在【对象创建】之后而【I/O 操作】发生之前执行某些操作，那么这个函数对你而言就十分重要了。

```c
function MyThing(options) {
  this.setupOptions(options);

  process.nextTick(function() {
    this.startDoingStuff();
  }.bind(this));
}

var thing = new MyThing();
thing.getReadyForStuff();

// thing.startDoingStuff() gets called now, not before.
```

It is very important for APIs to be either 100% synchronous or 100% asynchronous. Consider this example:

<font color="red">【注意！！】</font>保证你的函数一定是同步执行或者一定是异步执行，这非常重要！！参考如下的例子：

```c
// WARNING!  DO NOT USE!  BAD UNSAFE HAZARD!
function maybeSync(arg, cb) {
  if (arg) {
    cb();
    return;
  }

  fs.stat('file', cb);
}
```

博主注：在上面的例子中，如果 arg 参数未定义或者为假，那么这个函数就会直接执行传入的回调函数 cb 就变成了同步执行，而 arg 参数未真 就会执行 fs.stat 这样一个 I/O 操作变成了异步执行。这样你的操作就不能确定到底是同步还是异步。

This API is hazardous. If you do this:

这样执行是很危险。如果你还不清楚上述行为的危害请看下面的例子：

```c
maybeSync(true, function() {
  foo();
});
bar();
```

then it's not clear whether foo() or bar() will be called first.

那么，使用刚才那个不知道是同步还是异步的操作，在编程的时候你就会发现，你不能确定到底是 foo() 先执行，还是 bar() 先执行。

This approach is much better:

用下面的方法就可以更好的解决：

```c
function definitelyAsync(arg, cb) {
  if (arg) {
    process.nextTick(cb);
    return;
  }

  fs.stat('file', cb);
}
```

博主注：使用 process.nextTick 来调用 cb 会把这个调用变成和文件操作一样的异步操作，这样不论 arg 是真还是假，这个函数都是一个明确的异步操作了。
