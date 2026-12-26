---
title: "ElemeFE 内部分享：函数式编程简介"
description: "2016 年 7 月于饿了么大前端（ElemeFE）内部分享《函数式编程简介》（从入门到懵逼）：结合原版板书、王垠 40 行 Scheme CPS 转换与自研小语言 Linh Script，以及十年后站在 AI 时代的范式复盘。"
date: 2016-07-06T14:00:00+08:00
permalink: "/2016/07/06/elemefe-2016-functional-programming-intro/"
lang: "zh"
translationKey: "elemefe-2016-functional-programming-intro"
categories: ["演讲"]
tags: ["Talks", "Slides", "Functional Programming", "ElemeFE", "范式祛魅"]
---

2016 年我给这场分享起了个副标题，叫**《从入门到懵逼》**。十年后回头看，真正让人懵逼的从来不是 Lambda 表达式，而是工程师总想用某一种范式，去解决所有工程问题。

当时前端刚刚从 jQuery 迈向 ES6、React 和 Redux，社区里到处都在喊“纯函数、不可变性、高阶函数”，但大多数人只停留在 `.map()` / `.reduce()` 的 API 层面，一碰到底层思维就发懵。这场内部分享我故意绕开了学术派最爱搬出来的范畴论（Monad、Functor 那些劝退名词），而是从大家每天都在写的代码切入，把“函数式到底在解决什么”摊开讲清楚。

## 演讲信息

- **活动**：饿了么大前端内部分享（ElemeFE Keynote）
- **时间**：2016-07-06
- **讲师**：黄鼎恒（冰森 / Lellansin）
- **原版演讲文稿**：[FB intro - Lellansin.ppt.md（GitHub）](https://github.com/ElemeFE/keynote/blob/master/markdown/FB%20intro%20-%20Lellansin.ppt.md)

---

## 核心板书回顾

### 1. 认知跃迁一：从“指令操作”到“函数操作”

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

### 2. 认知跃迁二：万物皆序列（Lisp / Scheme）与递归

把一切运算进一步抽象成 `函数( 参数序列 )`，就自然过渡到了 Lisp / Scheme 家族的 S-Expression——`(1 + 2) * 3 - 4` 写作 `(- (* (+ 1 2) 3) 4)`。

当时现场还放了一张大家都笑场的老梗图——**“要想理解递归，必先理解递归”**：

![要想理解递归，必先理解递归](/images/talks/elemefe-fp-digui.jpg)

以及分享中专门拆解的**王垠 40 行 Scheme CPS（Continuation-Passing Style）转换代码**（下面这张就是当年 PPT 里一字一句写满中文注释的原版板书截图）：

![王垠 40 行 Scheme CPS 转换手写注释板书](/images/talks/elemefe-fp-schema.jpg)

为什么 1950 年代诞生的函数式编程范式几十年都不过时？PPT 里我写了一句当时很打动自己的回答：**因为它本质上不是某项潮流技术，而是数学；数学是不会过时的。**

### 3. 极客彩蛋：自研小语言 Linh Script

结尾我顺手展示了一个自己业余写的玩具脚本语言 **[Linh Script](https://github.com/Lellansin/Linh)**，尝试把类自然语言的表达和函数式思路揉在一起：

```text
set i 10.
echo "i is" i.

if gt i 5, do
    echo "i > 5",
    inc i,
    echo "i after increase is" i.
```

最后落回整场分享最核心的一句话：**没有银弹，没有最好，只有最适合——真正决定代码是否优雅的，是编程能力本身，而不是贴了什么范式标签。**

---

## 站在 2026 年的十年复盘

- **穿越了时间的判断**：无副作用、不可变数据、数据流组合，如今已经像空气一样融入了 React Hooks、Rust 所有权设计，甚至今天 AI Agent 的多步工具链编排本质上也是有向无环的数据流组合。“没有银弹”这句话更是历久弥新。
- **被新范式取代的部分**：在业务工程里手写 CPS 转换或玩弄极度抽象的 FP 体操早已退场。更有意思的一个反直觉变化是：在 2026 年 AI Coding 普及之后，**过度抽象的“炫技式函数式代码”反而同时对人类和 LLM 都不友好**——结构直白、低心智负担、显式表达意图的代码，比“一行组合子搞定但没人看懂”更有长期生命力。
