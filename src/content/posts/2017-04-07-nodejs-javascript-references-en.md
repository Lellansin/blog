---
title: "Understanding JavaScript References Through Node.js"
description: "Starting from hot-reloading modules with require.cache, this article demystifies JavaScript's pass-by-value semantics, C++ vs. JS references, module.exports vs. exports, and classic assignment puzzles."
date: 2017-04-07T23:51:49+08:00
permalink: "/en/2017/04/07/understanding-javascript-references-in-nodejs/"
lang: "en"
translationKey: "nodejs-javascript-references"
categories: ["Javascript", "NodeJS"]
tags: ["Node.js", "JavaScript"]
---

> Originally published in *Programmer* Magazine (《程序员》), Issue 3, 2017.

In the early days of Node.js (2011–2012), many developers came from PHP and found it annoying that editing server code required restarting the Node.js process (something PHP never needed). Tools like `node-supervisor` helped by auto-restarting on file changes, yet restarting still wiped all in-memory state and caused brief request downtime in production (this was before Node.js had `cluster`).

Coming from PHP myself, I wondered: *can we hot-reload Node.js modules without restarting the process?*

The natural starting point was `require`. Since modules are loaded via `require()`, what happens if we call `require()` again after editing a file?

`a.js`:

```javascript
var express = require('express');
var b = require('./b.js');

var app = express();

app.get('/', function (req, res) {
  b = require('./b.js');
  res.send(b.num);
});

app.listen(3000);
```

`b.js`:

```javascript
exports.num = 1024;
```

Even if you edit `b.js` to export `2048` and refresh the page, it still outputs `1024`. That's because `require` caches loaded module objects in `require.cache`, keyed by absolute file path. Clearing that cache entry before calling `require` again works:

```javascript
var path = require('path');
var express = require('express');
var b = require('./b.js');

var app = express();

app.get('/', function (req, res) {
  if (true) { // check if file changed
    flush();
  }
  res.send(b.num);
});

function flush() {
  delete require.cache[path.join(__dirname, './b.js')];
  b = require('./b.js');
}

app.listen(3000);
```

Next, I tried wrapping this into a PHP-style `include('./b.js')` helper so user code could stay clean:

```javascript
var include = require('./include');
var express = require('express');
var b = include('./b.js');
var app = express();

app.get('/', function (req, res) {
  res.send(b.num);
});

app.listen(3000);
```

Surprisingly, no matter how cleverly `include.js` reloaded `./b.js` internally, `b.num` inside `web.js` **never updated** unless `include('./b.js')` was called inside the request handler itself:

```javascript
app.get('/', function (req, res) {
  var b = include('./b.js');
  res.send(b.num);
});
```

Why couldn't `include.js` swap out what `b` pointed to from the outside? Because of a fundamental concept that trips up many developers: **how references actually work in JavaScript**.

## JavaScript References vs. Traditional References (C++)

In C++, a true reference alias lets a function reassign the caller's variable directly:

```cpp
#include <iostream>

using namespace std;

void test(int &p) // pass by reference
{
    p = 2048;
}

int main()
{
    int a = 1024;
    int &p = a; // p is a reference alias to a

    test(p);

    cout << "p: " << p << endl; // 2048
    cout << "a: " << a << endl; // 2048
    return 0;
}
```

In JavaScript, however:

```javascript
var obj = { name: 'Alan' };

function test1(obj) {
  obj = { hello: 'world' }; // attempts to reassign caller's obj
}

test1(obj);
console.log(obj); // { name: 'Alan' } — unchanged (1)

function test2(obj) {
  obj.name = 'world'; // mutates a property on the referenced object
}

test2(obj);
console.log(obj); // { name: 'world' } — mutated (2)
```

From `(1)`, JavaScript does **not** pass variables by reference—it passes a *copy* (pass by value). From `(2)`, when the value is an object, what gets copied is a reference (pointer) to that object. Put concisely:

> **JavaScript is strictly pass-by-value. When passing an object, it copies the reference value pointing to that object.**

Let's make this concrete with a plain assignment example:

```javascript
var obj = {
  data: {}
};

// data points to the same object as obj.data
var data = obj.data;

console.log(data === obj.data); // true

data.name = 'Alan';
data.test = function () {
  console.log('hi');
};

// Mutating properties through data mutates obj.data
console.log(obj); // { data: { name: 'Alan', test: [Function] } }

// Reassigning data only points the local variable to a new object
data = {
  name: 'Bob',
  add: function (a, b) {
    return a + b;
  }
};

console.log(data); // { name: 'Bob', add: [Function] }
console.log(obj);  // { data: { name: 'Alan', test: [Function] } }

// You must reassign obj.data itself to replace the property on obj
obj.data = {
  name: 'Bob',
  add: function (a, b) {
    return a + b;
  }
};

console.log(obj); // { data: { name: 'Bob', add: [Function] } }
```

Initially, after `var data = obj.data`:

```text
|   Slot   |  Points To  |
|----------|-------------|
| obj.data |  Memory #1  |
|   data   |  Memory #1  |
```

After `data = { name: 'Bob', ... }`:

```text
|   Slot   |  Points To  |
|----------|-------------|
| obj.data |  Memory #1  |
|   data   |  Memory #2  |
```

Reassigning `data` simply updates `data`'s own slot to point to `Memory #2`; `obj.data` still points to `Memory #1`.

## `module.exports` vs. `exports` in Node.js

The relationship between `obj.data` and `data` above is **identical** to the relationship between `module.exports` and `exports` in Node.js. Under the hood, Node.js wraps every CommonJS module in a function like this:

```javascript
function require(...) {
  var module = { exports: {} };
  ((module, exports) => {
    function some_func() {}

    exports = some_func;
    // Breaks the link: exports now points to some_func,
    // while module.exports is still {}!

    module.exports = some_func;
    // Properly replaces the exported value
  })(module, module.exports);
  return module.exports;
}
```

At module startup:

```javascript
console.log(module.exports === exports); // true
```

`exports` is merely a convenience local variable initialized with a copy of the reference to `module.exports`. Adding properties (`exports.foo = 1`) mutates the shared object, whereas reassigning `exports` directly (`exports = 1`) only overwrites the local parameter and has no effect on what `require()` returns:

```javascript
exports = 1;        // ineffective
module.exports = 1; // works
```

## A Classic Puzzle: `a.x = a = { n: 2 }`

Let's apply the exact same mental model to a famous JavaScript interview puzzle:

```javascript
var a = { n: 1 };
var b = a;
a.x = a = { n: 2 };
console.log(a.x);
console.log(b.x);
```

Step 1: Before the chained assignment:

```text
|  Slot  |    Points To      |
|--------|-------------------|
|   a    | Memory #1 {n: 1}  |
|   b    | Memory #1         |
```

Step 2: In `a.x = a = { n: 2 }`, property lookup `.` has higher precedence than `=`, so `a.x` resolves its target reference to `(Memory #1).x` *before* `a` is reassigned to `Memory #2 ({ n: 2 })`:

```text
|     Slot      |           Points To           |
|---------------|-------------------------------|
| 1) a          | Memory #2 ({ n: 2 })          |
| 2) Memory #1.x| Memory #2 ({ n: 2 })          |
| 3) b          | Memory #1 ({ n: 1, x: #2 })   |
```

Therefore:

- `a.x` evaluates `(Memory #2).x` → **`undefined`**
- `b.x` evaluates `(Memory #1).x` → **`{ n: 2 }`**

## Summary

JavaScript has no C++-style pass-by-reference—everything is passed by value, and for objects that value is a copied reference. You can mutate properties on the target object through any copy of its reference, but reassigning the variable itself never updates other variables holding copies of the old reference.

That explains both why naive Node.js hot-reloading fails (existing variables still hold references to the old module object) and why `exports = ...` doesn't replace `module.exports`. Node.js isn't doing any black magic here—it's pure JavaScript semantics.

For deeper Node.js internals and interview topics, check out [ElemeFE/node-interview](https://github.com/ElemeFE/node-interview).
