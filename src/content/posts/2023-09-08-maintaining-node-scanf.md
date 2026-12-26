---
title: "维护 node-scanf 的这些年：从 Buffer.alloc、十六进制浮点到向后兼容取舍"
description: "结合 Lellansin/node-scanf 多年维护记录与真实代码 diff，复盘 C99 十六进制浮点（%a）解析、补零整数（%05d）、new Buffer 废弃迁移、空值防御及兼容 Node v4 的工程取舍。"
date: 2023-09-08T10:00:00+08:00
permalink: "/2023/09/08/maintaining-node-scanf/"
lang: "zh"
translationKey: "maintaining-node-scanf"
categories: ["NodeJS", "开源"]
tags: ["Node.js", "npm", "scanf", "开源维护"]
---

[`Lellansin/node-scanf`](https://github.com/Lellansin/node-scanf) 是我早年用 Node.js 写的一个类 C 语言 `scanf` / `sscanf` 模块。功能非常克制，平时几乎没有存在感，但每隔一阵子就会有社区用户提 Issue 或 PR——从 Node.js 废弃警告、奇怪的格式化占位符，到输入非法参数时的崩溃。

2023 年 9 月发布了 `v1.2.0`（[`#45`](https://github.com/Lellansin/node-scanf/pull/45)），借着这个节点，把 2019–2023 年间几处最有代表性的代码改动翻出来做一次工程复盘。**长期维护一个基础 npm 小库，真正考验人的往往不是写新特性，而是怎么在「修掉历史坑」和「不弄坏旧用户代码」之间拿捏分寸。**

---

## 一、实现 C99 十六进制浮点数 `%a` 解析（`#25`）

在 C99 标准里，`scanf` 支持 `%a`（十六进制浮点数，例如 `0x1.fp3`）。有用户在 [Issue #24](https://github.com/Lellansin/node-scanf/issues/24) 里提出需要这个格式符，但在 JavaScript 里，`parseFloat("0x1.fp3")` 只会返回 `0`（因为 `parseFloat` 根本不识别 `0x` 前缀和 `p` 二进制指数）。

在 [`PR #25`](https://github.com/Lellansin/node-scanf/pull/25)（`+68/-0`）中，我们自己实现了一个轻量解析函数 `getHexFloat`：

```js
var getHexFloat = function(pre, next) {
  var hfParams = getInput(
    pre,
    next,
    '^([+-]?)0x([0-9a-f]*)(.[0-9a-f]*)?(p[+-]?[0-9a-f]+)?',
    'HEXFLOAT'
  );
  var sign = hfParams[2];
  var sint = hfParams[3];
  var spoint = hfParams[4];
  var sexp = hfParams[5] || 'p0';

  // 把整数部分与小数部分的十六进制数字直接拼起来按整数解析
  var integer = parseInt(
    sign + sint + (spoint !== undefined ? spoint.slice(1) : ''),
    16
  );

  // 每向右移 1 位十六进制小数，等价于乘以 16（即 2^4），所以二进制指数要减去 4 * 小数位数
  var exponent =
    parseInt(sexp.slice(1), 16) -
    4 * (spoint !== undefined ? spoint.length - 1 : 0);

  return integer * Math.pow(2, exponent);
};
```

这个实现最巧妙的地方在于**避免手工做浮点小数累加带来的精度误差**：直接把十六进制小数点「拿掉」拼成一个大整数 `parseInt(..., 16)`，再把 2 的指数减去 `4 * 小数位数`（因为 `16^(-k) = 2^(-4k)`），最后一次乘以 `Math.pow(2, exponent)` 得到结果，代码不到 20 行且逻辑非常干净。

---

## 二、支持补零整数 `%05d`：为什么遇到非法格式符不抛异常？（`#21`）

早期 `node-scanf` 拆分格式串的正则写得很简单：`[^%]*%[A-Za-z][^%]*`，这导致像 `%05d` 这种带宽度/补零修饰的格式符完全匹配不到。

在 [`PR #21`](https://github.com/Lellansin/node-scanf/pull/21) 中，我们把正则放宽为 `[^%]*%[0-9]*[A-Za-z][^%]*`，并在 `dealType` 中剥离宽度修饰符提取真实类型：

```diff
-  var res = format.match(/%[A-Za-z]+/);
+  var res = format.match(/%(0[1-9]+)?[A-Za-z]+/);
   var res2 = format.match(/[^%]*/);
   if (!res) {
+    // DID NOT throw error here to stay compatible with old version
+    console.warn('Invalid scanf selector: [%s]', format);
     return null;
   }
-  var type = res[0];
+  var type = res[0].replace(res[1], '');
```

注意这里特意加的一行注释：`// DID NOT throw error here to stay compatible with old version`。从「教科书式」设计来看，遇到非法格式符应该直接 `throw new Error(...)`；但对于已经发布多年、被不少老脚本直接依赖的 npm 库来说，**把原本返回 `null` 的路径突然改成抛未捕获异常，本质上是一次破坏性变更（Breaking Change）**。因此在 minor 版本里选择 `console.warn` + 返回 `null`，把兼容性放在第一位。

---

## 三、空值防御：`str.constructor != String` 的隐蔽崩溃（`#23` / `#26`）

早期写 `sscanf(str, format)` 时，校验输入是否为字符串用的是：

```js
// ❌ 当 str 为 undefined 或 null 时直接 TypeError 崩溃
if (str.constructor != String || !str.length) {
  return null;
}
```

这个写法在传入数字或对象时能工作，但只要上游传入 `undefined` 或 `null`，还没走到判断就会直接抛出 `TypeError: Cannot read property 'constructor' of undefined`。

在 [`PR #23`](https://github.com/Lellansin/node-scanf/pull/23) 和 [`#26`](https://github.com/Lellansin/node-scanf/pull/26) 中，改成标准的 `typeof` 检查并补上了 `test/abnormal.js` 异常输入测试集：

```js
if (typeof str !== 'string' || !str.length) {
  return null;
}
```

基础库的边界单测永远不能只测「正常输入」，`undefined` / `null` / `''` 这些异常入参才是最容易在线上炸掉的地方。

---

## 四、优雅消除 `new Buffer()` 废弃警告，同时不放弃老 Node（`#28`）

Node.js 从 v6/v10 开始逐步废弃 `new Buffer(size)`，原因很充分：旧版 `new Buffer(size)` 分配的是未清零的原始内存，极易造成敏感内存数据意外泄漏（且不同参数类型行为不一致）。新版 Node 运行 `node-scanf` 时，控制台会直接刷 `DeprecationWarning: Buffer() is deprecated`。

因为 `lib/gets.js` 里只用来同步读取 `stdin` 缓冲区，改起来其实只需要一行——但考虑到 `package.json` 里声明的还是 `"engines": { "node": ">= 4" }`，而 `Buffer.alloc` 是在 Node v5.10 才引入的，我们在 [`PR #28`](https://github.com/Lellansin/node-scanf/pull/28)（随 `v1.1.1` 发布）里写成了特性检测：

```diff
-var buf = new Buffer(BUFSIZE);
+var buf = Buffer.alloc ? Buffer.alloc(BUFSIZE) : new Buffer(BUFSIZE);
```

同理，在引入 Prettier 统一全仓代码风格（[`#20`](https://github.com/Lellansin/node-scanf/pull/20)）时，立刻发现格式化后的部分语法在 Node v4 下存在兼容隐患，紧接着又补了 [`#22`](https://github.com/Lellansin/node-scanf/pull/22)（`fix: prettier compatible with node v4.x`）把 CI 矩阵重新拉绿。

---

## 五、版本演进一览

| 版本 / PR | 日期 | 核心变化 |
| --- | --- | --- |
| [`#20`](https://github.com/Lellansin/node-scanf/pull/20) / [`#22`](https://github.com/Lellansin/node-scanf/pull/22) | `2019-08-16` | 引入 Prettier 并确保兼容 Node.js v4.x |
| [`#23`](https://github.com/Lellansin/node-scanf/pull/23) | `2019-08-20` | `typeof str !== 'string'` 防御校验与异常测试 |
| `v1.1.0`（[`#21`](https://github.com/Lellansin/node-scanf/pull/21) / [`#25`](https://github.com/Lellansin/node-scanf/pull/25) / [`#26`](https://github.com/Lellansin/node-scanf/pull/26) / [`#27`](https://github.com/Lellansin/node-scanf/pull/27)） | `2019-12-20` | 支持补零整数 `%05d`、十六进制浮点 `%a` 与参数校验器 |
| `v1.1.1`（[`#28`](https://github.com/Lellansin/node-scanf/pull/28) / [`#29`](https://github.com/Lellansin/node-scanf/pull/29)） | `2019-12-20` | `new Buffer` → `Buffer.alloc` 兼容迁移，消除废弃警告 |
| `v1.2.0`（[`#45`](https://github.com/Lellansin/node-scanf/pull/45)） | `2023-09-08` | 升级依赖与测试工具链（Mocha 10 / lockfile v2），发布 v1.2.0 |

回头看，一个小巧的工具库能跨越十来年依然有人用、有人提 PR，靠的不是堆砌花哨功能，而是**守住向后兼容底线、把每一个真实 Issue 沉淀成回归测试**。

仓库地址：https://github.com/Lellansin/node-scanf
