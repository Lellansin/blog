---
title: "nodejs constructor instanceof constructor"
description: "今天在做数据缓冲，新旧实体对比的时候，使用 underscore.js 的 isEqual 方法，结果因为一些问题不能工作。于是跟踪到 underscore 内部去看，发现了这段代码： 本来 instanceof 这个东西就是用来看一个对象的实例： 在我的印象中也就是用来做如上这种判断而已，所..."
date: 2013-09-02T18:41:47+08:00
permalink: "/2013/09/02/nodejs-constructor-instanceof-constructor/"
lang: "zh"
categories: ["Javascript", "NodeJS"]
tags: []
wpId: 1372
---

今天在做数据缓冲，新旧实体对比的时候，使用 underscore.js 的 isEqual 方法，结果因为一些问题不能工作。于是跟踪到 underscore 内部去看，发现了这段代码：

```javascript
    // Objects with different constructors are not equivalent, but `Object`s
    // from different frames are.
    var aCtor = a.constructor, bCtor = b.constructor;
    if (aCtor !== bCtor && !(_.isFunction(aCtor) && (aCtor instanceof aCtor) &&
                             _.isFunction(bCtor) && (bCtor instanceof bCtor))) {
      return false;
    }
```

本来 instanceof 这个东西就是用来看一个对象的实例：

```javascript
var str = new String("hello");
console.log(str instanceof String); // true
```

在我的印象中也就是用来做如上这种判断而已，所以当我发现了 underscore 中这种 aCtor instanceof aCtor 的情况时表示十分不能理解。找了好几个地方都没有什么资料，最后只有自己用穷举研究了一边。

<h1>constructor instanceof constructor</h1>

穷举遍历所有 GLOBAL 下的对象，发现除了 console、process、Infinity、isFinite、undefined 之外，其他所有内置对象的 constructor 都是自己 constructor 的实例。

而所有能 new 出来实例的，除了 Object 和 Function 的实例，其他实例的 constructor 都不是自己 constructor 的实例。

根据上述现象，我没有丝毫技术含量 (Orz) 的得出了这个结论：

```javascript
aCtor = a.constructor
当 aCtor instanceof aCtor == true 的时候
```

这个 a 只可能是内置全局对象，或者是 Object 和 Function 的实例。。

（环境 nodejs v0.10.15）
