---
title: "ElemeFE Tech Talk: Introduction to Functional Programming"
description: "July 2016 internal tech talk at ElemeFE ('From Beginner to Bewildered'): slide notes comparing imperative and functional thinking, Yin Wang's annotated 40-line Scheme CPS converter, and Linh Script."
date: 2016-07-06T14:00:00+08:00
permalink: "/en/2016/07/06/elemefe-2016-functional-programming-intro/"
lang: "en"
translationKey: "elemefe-2016-functional-programming-intro"
categories: ["Talks"]
tags: ["Talks", "Slides", "Functional Programming", "ElemeFE"]
---

In July 2016, I gave an internal talk at ElemeFE titled *Introduction to Functional Programming*, with the playful subtitle **"From Beginner to Bewildered"**.

With ES6, React, and Redux gaining momentum, pure functions, immutability, and higher-order functions were everywhere—yet most discussions either stayed at `.map()` / `.reduce()` surface APIs or jumped straight into intimidating category-theory jargon. This session deliberately skipped monads and functors and built intuition straight from everyday code.

## Session Info & Original Slides

- **Event**: ElemeFE Internal Tech Talk (Keynote Series)
- **Date**: July 6, 2016
- **Speaker**: Dingheng Huang (Lellansin)
- **Original Slide Notes (Markdown)**: [FB intro - Lellansin.ppt.md on GitHub](https://github.com/ElemeFE/keynote/blob/master/markdown/FB%20intro%20-%20Lellansin.ppt.md)

---

## Key Slide Notes

### 1. Replacing Imperative Steps with Function Composition

Starting from C++ Win32 callbacks and C++11 lambdas, the deck contrasted imperative state mutation against functional composition on simple examples such as summing even numbers from `2` to `100` and evaluating `(1 + 2) * 3 - 4`:

```python
# Imperative: step-by-step state mutation
res = 0
for x in range(1, 101):
    if x % 2 == 0:
        res += x

# Functional: declarative transformation over a sequence
sum([x for x in range(2, 101) if x % 2 == 0])
```

```javascript
// Function composition & fluent chaining
var result = sub(multiply(add(1, 2), 3), 4);
add(1, 2).multiply(3).sub(4);
```

### 2. "Everything Is a Sequence", Recursion, and Scheme CPS

Generalizing expressions into `fn(arg_sequence)` led directly to Lisp/Scheme S-expressions (`(- (* (+ 1 2) 3) 4)`), a classic recursion meme on stage (*"To understand recursion, you must first understand recursion"*), and a line-by-line annotated breakdown of Yin Wang's 40-line Scheme Continuation-Passing Style (CPS) transformer:

![Recursion meme from the original 2016 deck](/images/talks/elemefe-fp-digui.jpg)

![Annotated 40-line Scheme CPS transformation slide](/images/talks/elemefe-fp-schema.jpg)

Why has a 1950s paradigm never gone out of style? Because at its core it is mathematics—and math does not expire.

### 3. Expressiveness, Side-Effect Control, and Linh Script

Minimizing side effects pays off directly in expressiveness, loose coupling, concurrency friendliness, and testability. I closed the session with a quick demo of my hobby scripting language [Linh Script](https://github.com/Lellansin/Linh) and a grounded reminder: **there is no silver bullet—there is only the right tool for the problem, and code elegance depends on engineering craft, not paradigm labels.**
