---
title: "JavaScript ES6 Proxy 常见场景与实践"
description: "Proxy 提供了一个对象的包装方式，开发者可以通过这层封装（traps）来劫持对一个对象的各个访问（access）方式（handler）。"
date: 2019-09-15T10:00:00+08:00
permalink: "/2019/09/15/javascript-es6-proxy-use-cases/"
lang: "zh"
categories: ["JavaScript"]
tags: ["JavaScript", "ES6", "Proxy"]
---

> 本文整理自微信公众号「Node地下铁」：[微信原文](https://mp.weixin.qq.com/s/rcm-qnhus2miGjYf0owVHQ)。

Proxy 提供了一个对象的包装方式，开发者可以通过这层封装（traps）来劫持对一个对象的各个访问（access）方式（handler）。

有了这层封装我们可以使用 Proxy 来做很多的事情，在文章开始之前首先我们简单看下本文主要介绍的几个场景，分别是：

- getter/setter

- 校验/过滤

- 日志/统计

- 动态代理

以及支持的，方便开发者劫持的 handler 类型：

- getter/setter

- Function call/construct

- in、delete 操作符

- property 相关（如 `Object.defineProperty`、`Object.getPrototypeOf` 等）

完整的支持列表参见MDN 的Proxy 文档: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy

**Getter/Setter**

Proxy 适用的最简单的场景，莫过于 getter/setter 了，比如：

```cs
const language = {
 set current(name) {
   this.log.push(name);
 },
 log: []
}
language.current = 'EN';
language.current = 'FA';

console.log(language.log);
// ["EN", "FA"]
```

```

```

通过对原生的 JSON 对象指定 getter/setter 方法，这个场景平移到 Proxy 上来则是：

```javascript
const language = new Proxy({ log: [] }, {
  set: (target, key, value) => {
    if (key === 'current') {
      target.log.push(value);
    }
  }
});

language.current = 'EN';
language.current = 'FA';

console.log(language.log);
// ["EN", "FA"]
```

可以很明显的发现虽然设置单个 key 的 getter/setter 变复杂了，但是使用 Proxy 批量和匿名设置 getter/setter 的逻辑变得简单了。

**
**

**校验/过滤**

通过使用 Proxy 的 traps 可以很简单的做动态类型检查，例如：

```javascript
const schema = {
  name: 'string',
  age: 'number',
  gender: 'string',
};

const person = new Proxy(
  {},
  {
    set: (target, key, value) => {
      if (key in schema &&
          typeof value === schema[key]) {
        target[key] = value;
      }
      // 类型错误 & 不存在的 key
      // 不做任何事情 (也可以报错)
    },
  },
);

person.name = 'Alan';
person.age = 22;
person.gender = 1234; // 错误类型, 自动忽略

console.log(person);
// { name: 'Alan', age: 22 }
```

上面是 setter 的例子，getter 的例子也可以适用于前端从表单中取数据校验，也可以适用于 Node.js 里在 Koa 类的 router 中从 query、body 等地方取数据的自动校验。

另外还有其他的时机可以校验，比如 new 的时候：

```javascript
class Person {
  constructor(name) {
    this.name = name;
  }
}

const proxy = new Proxy(Person, {
  construct(target, args) {
    console.log('Person constructor called');
    // 可以在这里检查 new 对象的时候传的参数是否正确
    return new target(...args);
  },
});

new proxy('Alfred');
```

除此之外开发者还可以在函数被调用的时候、重新定义或获取 property 等时机做各种检验。

理论上来说，定义 Proxy 来规范要使用的类/对象，可以达到与 Golang 的 interface 规范同等的效果。

**日志/统计**

我们都知道 JavaScript 是一个动态类型的语言，也就是说一个对象上的属性可能随时会被修改，通过 Proxy 我们可以便捷的在多个环境进行日志和统计行为。

常见的比如说，我们有一个对象一个请求执行完毕之后，结果这个对象上的某个东西不知道可能在哪里被修改了，之前只能一点一点 review 代码来查找，通过 Proxy 的话则可以：

```javascript
const data = {
  name: 'The Devil wears prada',
  author: 'Lauren Weisberger',
};

const proxy = new Proxy(data, {
  set: (target, key, value) => {
    console.log('设置', key, ':', target[key], '->', value);
    target[key] = value;
  },
});

proxy.name = 'Notebook';
// 设置 name : The Devil wears prada -> Notebook
proxy.name = 'asdf';
// 设置 name : Notebook -> asdf
```

如上述例子一样，来定位对象的某个属性到底是什么时候被修改，并且你也可以通过 console.trace 等方法来排查是在什么地方被修改了。

扩展到其他类型的 handler，你对某个对象包了一层 Proxy 之后，你还可以知道它上面的属性是什么时候什么地方被读取、被调用、被初始化、被删除、被存取 property 等等。

听起来排查动态类型的问题可以变得更简单了。如果有了流行的对象监控库，开发者可以主需要引入这个库然后包一下需要监控的对象就可以把这个对象完整的操作记录都打印出来了。

**动态代理**

我们来看一个简单的 20 行 API 代理：

```javascript
const axios = require('axios');

const instance = axios.create({ baseURL: 'http://localhost:3000/api' });
const METHODS = ['get', 'post', 'patch'];

// proxy api
const api = new Proxy({}, {
  // proxy api.${name}
  get: (_, name) => new Proxy({}, {
    // proxy api.${name}.${method}
    get: (_, method) => METHODS.includes(method) && new Proxy(() => {}, {
      // proxy api.${name}.${method}()
      apply: (_, self, [config]) => instance.request({
        url: name, // /api/${name}
        method, // ${method}
        ...config,
      }),
    }),
  }),
});
```

使用方式可以是：

```javascript
// GET /api/user?id=12
api.user
  .get({ params: { id: 12 } })
  .then((user) => console.log(user))
  .catch(console.error);

// POST /api/register
api.register
  .post({ body: { username: 'xxx', passworld: 'xxxx' }})
  .then((res) => console.log(res))
  .catch(console.error);
```

设计模式中有一种中介者模式（Mediator pattern），在这个模式中，可以把 Proxy 当做对象之间的交互时候的中介。在这种情况下，我们不需要定义不同的对象之间的关系，只需要 Proxy 对外保证一致的体验即可。

更长远一点来说，通过 Proxy 也可以实现热重载的场景，我们可以通过让 Proxy 指向新 require 的代码来替换旧版的代码来实现热重载而对开发者隐藏这个细节。
