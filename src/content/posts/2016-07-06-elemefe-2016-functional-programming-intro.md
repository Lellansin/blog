---
title: "ElemeFE 内部分享：函数式编程简介"
description: "2016 年 7 月于饿了么大前端（ElemeFE）内部分享《函数式编程简介》（从入门到懵逼）：涵盖指令式与函数式对比、Lisp/Scheme 序列思想、王垠 40 行 Scheme CPS 转换板书与 Linh Script。"
date: 2016-07-06T14:00:00+08:00
permalink: "/2016/07/06/elemefe-2016-functional-programming-intro/"
lang: "zh"
translationKey: "elemefe-2016-functional-programming-intro"
categories: ["演讲"]
tags: ["Talks", "Slides", "Functional Programming", "ElemeFE"]
---

2016 年 7 月，我在饿了么大前端（ElemeFE）做了一场题为《函数式编程简介》的内部分享，副标题叫**《从入门到懵逼》**。

当时随着 ES6、React 和 Redux 普及，社区里到处都在讨论“纯函数、不可变性、高阶函数”，但很多人只停留在 `.map()` / `.reduce()` 的 API 用法上，一遇到范畴论、Monad、Functor 这些学术名词就劝退了。这场分享我刻意绕开了抽象概念，直接从日常写惯的命令式代码出发，把函数式背后的核心思维拆开讲清楚。

## 演讲信息

- **活动**：饿了么大前端内部分享（ElemeFE Keynote）
- **时间**：2016-07-06
- **讲师**：黄鼎恒（冰森 / Lellansin）
- **原版演讲文稿**：[FB intro - Lellansin.ppt.md（GitHub）](https://github.com/ElemeFE/keynote/blob/master/markdown/FB%20intro%20-%20Lellansin.ppt.md)

---

## 核心板书回顾

### 1. 从“指令操作”到“函数操作”

分享先从大家熟悉的 C++ 回调函数（Win32 `DialogProc`）与 C++11 Lambda 表达式热身，再用一个极简的 Python 例子对比两种思维——求 `2` 到 `100` 之间所有偶数的和：

```python
# 指令式：告诉机器“怎么做”（维护可变状态 res）
res = 0
for x in range(1, 101):
    if x % 2 == 0:
        res += x

# 函数式：描述“要什么”（对序列做过滤与归约）
sum([x for x in range(2, 101) if x % 2 == 0])
```

同样，对于数学表达式 `(1 + 2) * 3 - 4`：

```javascript
// 传统过程式：引入一连串中间变量
var a = 1 + 2;
var b = a * 3;
var c = b - 4;

// 函数组合：用函数操作代替指令步骤
var result = sub(multiply(add(1, 2), 3), 4);

// 变形为链式/管道表达，更接近自然语言
add(1, 2).multiply(3).sub(4);
```

### 2. 万物皆序列（Lisp / Scheme）与递归

把一切运算进一步抽象成 `函数( 参数序列 )`，就自然过渡到了 Lisp / Scheme 家族的 S-Expression——`(1 + 2) * 3 - 4` 写作 `(- (* (+ 1 2) 3) 4)`。

当时现场还放了一张大家都笑场的老梗图——**“要想理解递归，必先理解递归”**：

![要想理解递归，必先理解递归](/images/talks/elemefe-fp-digui.jpg)

以及分享中专门拆解的**王垠 40 行 Scheme CPS（Continuation-Passing Style）转换代码**（当年 PPT 里一字一句写满中文注释的原版板书）：

![王垠 40 行 Scheme CPS 转换手写注释板书](/images/talks/elemefe-fp-schema.jpg)

为什么诞生于上世纪 50 年代的函数式编程范式一直没有过时？本质上是因为它不是某项短期技术，而是**数学**——函数式的初衷是为了理论演算，用更简洁的方式定义计算，而数学是不会过时的。

### 3. 表达能力、无副作用与自研小语言 Linh Script

只用函数、减少外部副作用带来的直接工程收益是：**更强的表达能力、低耦合、更容易做并发与异步操作，也更利于单元测试**。结尾顺手展示了一个自己业余写的玩具脚本语言 **[Linh Script](https://github.com/Lellansin/Linh)**，尝试把接近自然语言的语法和函数式思路结合起来：

```text
set i 10.
echo "i is" i.

if gt i 5, do
    echo "i > 5",
    inc i,
    echo "i after increase is" i.
```

整场分享最后落在一句很实在的提醒上：**没有银弹，没有最好，只有最适合——真正决定代码是否优雅的，是工程师的编程能力本身，而不是用了什么范式。**
