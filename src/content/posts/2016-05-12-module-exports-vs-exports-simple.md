---
title: "module.exports 与 exports 的区别解释【极简版】这还看不懂就没救了。。。"
description: "用最简代码拆解 Node.js 中 module.exports 与 exports 的引用关系，一眼看懂为何直接给 exports 赋值不会生效。"
date: 2016-05-12T12:07:22.182000+08:00
permalink: "/2016/05/12/module-exports-vs-exports-simple/"
lang: "zh"
categories: ["NodeJS"]
tags: ["Node.js"]
---

```javascript
// -------- node.js core --------

var module = {
  exports: {

  }
};

exports = module.exports;

// -------- 下面正常写代码 --------

exports.name = 'Alan';
exports.test = function () {
  console.log('hi')
};

// 给导出的对象添加属性，直接这样就好了
console.log(module) // { exports: { name: 'Alan', test: [Function] } }

exports = {
  name: 'Bob',
  add: function (a, b) {
    return a + b;
  }
}

// 不过 ① exports 是一个引用，直接赋值给它，只是让这个变量等于另外一个引用
console.log(exports) // { name: 'Bob', add: [Function] }
// 并不会修改到导出的对象
console.log(module) // { exports: { name: 'Alan', test: [Function] } }

module.exports = {
  name: 'Bob',
  add: function (a, b) {
    return a + b;
  }
}

// ∵① 所以 只有通过 module.exports 才能真正修改到 exports 本身
console.log(module) // { exports: { name: 'Bob', add: [Function] } }
```

---

> 本文最初发布于 CNode 社区：[https://cnodejs.org/topic/17896](https://cnodejs.org/topic/17896)

