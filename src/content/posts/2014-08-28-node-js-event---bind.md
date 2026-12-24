---
title: "node.js event 与 bind 事件转发"
description: "event 与 bind 执行结果, 一秒钟之后输出： 事件转发 执行结果, 一秒钟之后输出： 使用 bind 指定事件触发函数以及事件转发的应用实例，可以参见 Pomelo 中的 connector 操作 ，应用代码具体："
date: 2014-08-28T11:02:50+08:00
permalink: "/2014/08/28/node-js-event-与-bind-事件转发/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1907
---

<h1>event 与 bind</h1>

```javascript
var util = require('util');
var EventEmitter = require('events').EventEmitter; 

var event = new EventEmitter(); 

function MyClass() {

}

util.inherits(MyClass, EventEmitter);

MyClass.prototype.myEventFunc = function() {
	console.log('自定义事件 my_event 被触发.'); 
};

var obj = new MyClass();

obj.on('my_event', obj.myEventFunc.bind(this)); 

setTimeout(function() { 
	obj.emit('my_event'); 
}, 1000);
```

执行结果, 一秒钟之后输出：

```text
自定义事件 my_event 被触发.
```

<h1>事件转发</h1>

```javascript
var util = require('util');
var EventEmitter = require('events').EventEmitter; 

var event = new EventEmitter(); 

function MyClassOne() {

}

util.inherits(MyClassOne, EventEmitter);

MyClassOne.prototype.myFirstEventFunc = function() {
	console.log('自定义事件 first_event 被触发.'); 
};

function MyClassTwo() {

}

util.inherits(MyClassTwo, EventEmitter);

var one = new MyClassOne();
var two = new MyClassTwo();

// 将 ClassOne 的 first_event 事件转发给 ClassTwo 的 second_event 触发
one.on('first_event', two.emit.bind(two, 'second_event'));

two.on('second_event', function() {
	console.log('自定义事件 second_event 被触发.'); 
}); 

setTimeout(function() { 
	one.emit('first_event'); 
}, 1000);
```

执行结果, 一秒钟之后输出：

```text
自定义事件 second_event 被触发.
```

使用 bind 指定事件触发函数以及事件转发的应用实例，可以参见 <a href="https://github.com/NetEase/pomelo/blob/master/lib/connectors/hybrid/switcher.js#L31" target="_blank">Pomelo 中的 connector 操作</a>，应用代码具体：

```javascript
// ...
this.server.on('connection', this.newSocket.bind(this)); // 指定 socket 服务器连接事件的回调函数为 this.newSocket
this.wsprocessor.on('connection', this.emit.bind(this, 'connection')); // 将 websocket 处理器的连接事件转发给当前类的 connection 事件
this.tcpprocessor.on('connection', this.emit.bind(this, 'connection')); // 将 tcp 处理器的连接事件转发给当前类的 connection 事件
// ...
```
