---
title: "刚在npm上看到一个很有意思的 json module，据说解析速度比v8还快"
description: "名字叫 json-- 其实这个减号也是有意思的，作者原话，翻译不怎么样直接上原文 <h1 Why so fast?</h1 The trick that made this sped up is that, it only parses the parts that are in..."
date: 2013-08-08T15:50:00.167000+08:00
permalink: "/2013/08/08/fast-json-module-for-nodejs/"
lang: "zh"
categories: ["NodeJS"]
tags: ["Node.js", "JSON"]
---

名字叫 json-- 其实这个减号也是有意思的，作者原话，翻译不怎么样直接上原文

<h1>Why so fast?</h1>

The trick that made this sped up is that, it only parses the parts that are in the path, and it skips the parts that is not in the specified path with a simple code without verifying it. This is very experimental, and this skipping might result in an undefined state if it tries to parse an invalid JSON string.

所以取名叫 json-- 了


npm: [https://npmjs.org/package/json--](https://npmjs.org/package/json--)
github: [https://github.com/alFReD-NSH/JSON--](https://github.com/alFReD-NSH/JSON--)

---

> 本文最初发布于 CNode 社区：[https://cnodejs.org/topic/4465](https://cnodejs.org/topic/4465)

