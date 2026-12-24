---
title: "node-pnglib 跨平台画 png 的轻量基础库"
description: "最近手痒造的轮子。。一个可以用纯 JavaScript 撸 png 的库，在路由器、树莓派之类的平台上有画图需求的同学可以看看。 Github 地址： https://github.com/Lellansin/node-pnglib 安装 npm install node - pnglib 示..."
date: 2017-08-02T17:27:42+08:00
permalink: "/2017/08/02/node-pnglib-跨平台画-png-的轻量基础库/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 2488
---

<h1><a href="http://badge.fury.io/js/node-pnglib" target="_blank" rel="noopener"><img src="https://badge.fury.io/js/node-pnglib.svg" alt="NPM Version" /></a> <a href="https://travis-ci.org/Lellansin/node-pnglib" target="_blank" rel="noopener"><img src="https://travis-ci.org/Lellansin/node-pnglib.png?branch=master" alt="Build Status" /></a> <a href="https://coveralls.io/github/Lellansin/node-pnglib" target="_blank" rel="noopener"><img src="https://img.shields.io/coveralls/Lellansin/node-pnglib/master.svg" alt="Coveralls Status" /></a></h1>

最近手痒造的轮子。。一个可以用纯 JavaScript 撸 png 的库，在路由器、树莓派之类的平台上有画图需求的同学可以看看。 Github 地址：<a href="https://github.com/Lellansin/node-pnglib" target="_blank" rel="noopener">https://github.com/Lellansin/node-pnglib</a>

<h2>安装</h2>

<pre class="prettyprint"><code><span class="pln">npm install node</span><span class="pun">-</span><span class="pln">pnglib</span></code></pre>

<h2>示例</h2>

<strong>使用 http server</strong>

```javascript
const http = require('http');
const PNGlib = require('node-pnglib');

http.createServer(function (req, res) {
  if(req.url == '/favicon.ico') return res.end('');

  // width 100, height 40
  let png = new PNGlib(100, 40);

  // from (0, 20)
  let lineIndex = png.index(0, 20);
  for (let i = 0; i < 100; i++) {
    // draw a line to (0, 75)
    png.buffer[lineIndex + i] = png.color('blue');
  }

  res.setHeader('Content-Type', 'image/png');
  res.end(png.getBuffer());
}).listen(3001);
```

Output:

<img src="https://dn-cnode.qbox.me/FludPLPoz3qMs740Jrv2A3K1vC27" alt="line.png" />

<strong>保存文件</strong>

```javascript
const fs = require('fs');
const PNGlib = require('node-pnglib');

let png = new PNGlib(150, 150);
for (let i = 20; i < 100; i++) {
  for (let j = 20; j < 100; j++) {
    png.setPixel(i + 10, j + 25, '#cc0044');
    png.setPixel(i + 20, j + 10, '#0044cc');
    png.setPixel(i + 30, j, '#00cc44');
  }
}

fs.writeFileSync('./block.png', png.getBuffer());
```

Output:

<img src="https://dn-cnode.qbox.me/Fg4pzEJvCJBSIPG30FFlgA51BhAA" alt="block.png" />

<strong>来画几个波浪线</strong>

```javascript
const http = require('http');
const PNGlib = require('node-pnglib');

http.createServer(function (req, res) {
  if(req.url == '/favicon.ico') return res.end('');

  let png = new PNGlib(100, 100);

  for (let i = 0; i < 65; i++) {
    for (let j = 10; j < 65; j++) {
      png.setPixel(i + 10, j + 20, '#cc0044');
      png.setPixel(i + 20, j + 10, '#0044cc');
      png.setPixel(i + 30, j, '#00cc44');
    }
  }
  res.setHeader('Content-Type', 'image/png');
  res.end(png.getBuffer());
}).listen(3001);
```

Output:

<img src="https://dn-cnode.qbox.me/FqCLPUHfvvFquBKGnwB9opASR6d3" alt="wave.png" />

<h1>基准测试</h1>

<pre class="prettyprint"><code><span class="com"># 简单的划线</span><span class="pln">

pnglib x </span><span class="lit">1</span><span class="pun">,</span><span class="lit">021</span><span class="pln"> ops</span><span class="pun">/</span><span class="pln">sec </span><span class="pun">±</span><span class="lit">3.37</span><span class="pun">%</span> <span class="pun">(</span><span class="lit">76</span><span class="pln"> runs sampled</span><span class="pun">)</span><span class="pln">
pnglib</span><span class="pun">-</span><span class="pln">es6 x </span><span class="lit">3</span><span class="pun">,</span><span class="lit">293</span><span class="pln"> ops</span><span class="pun">/</span><span class="pln">sec </span><span class="pun">±</span><span class="lit">4.79</span><span class="pun">%</span> <span class="pun">(</span><span class="lit">79</span><span class="pln"> runs sampled</span><span class="pun">)</span><span class="pln">
node</span><span class="pun">-</span><span class="pln">pnglib x </span><span class="lit">17</span><span class="pun">,</span><span class="lit">027</span><span class="pln"> ops</span><span class="pun">/</span><span class="pln">sec </span><span class="pun">±</span><span class="lit">0.93</span><span class="pun">%</span> <span class="pun">(</span><span class="lit">87</span><span class="pln"> runs sampled</span><span class="pun">)</span>
<span class="typ">Fastest</span> <span class="kwd">is</span><span class="pln"> node</span><span class="pun">-</span><span class="pln">pnglib

node v8</span><span class="pun">.</span><span class="lit">1.1</span>
<span class="typ">MacBook</span> <span class="typ">Pro</span> <span class="pun">(</span><span class="typ">Retina</span><span class="pun">,</span> <span class="lit">13</span><span class="pun">-</span><span class="pln">inch</span><span class="pun">,</span> <span class="typ">Early</span> <span class="lit">2015</span><span class="pun">)</span>
<span class="lit">2.7</span> <span class="typ">GHz</span> <span class="typ">Intel</span> <span class="typ">Core</span><span class="pln"> i5</span></code></pre>

比同类型库要快（单纯划线比原版要快 10+ 倍）。 你可以在<a href="https://github.com/Lellansin/node-pnglib/blob/master/bench/" target="_blank" rel="noopener">这里</a> 查看详细的基准测试内容。

<h1>验证码</h1>

应用上使用这个替换了 <a href="https://cnodejs.org/topic/581b2502e90cfbec054d763f" target="_blank" rel="noopener">captchapng</a> （因为这个库有没维护了所以撸了这些基础库） 发了个平滑迁移的 <a href="https://www.npmjs.com/package/captchapng2" target="_blank" rel="noopener">captchapng2</a>。

之前用 captchapng 的同学欢迎转过来，有需求可以在 github 提，最近半年应该都会维护。
