---
title: "node.js express 防盗链模块 anti-leech"
description: "原来发了个简单的 原理 。最近抽空把反盗链的模块好好写了一下。 安装 使用 测试内容： localhost:8004 在白名单之中，而 127.0.0.1:8004 不在白名单中，所以 localhost:8004 下访问正常，而 127.0.0.1:8004 下则被重定向到指定的图片。 额，..."
date: 2014-09-21T01:33:57+08:00
permalink: "/2014/09/21/node-js-express-防盗链模块-anti-leech/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1961
---

原来发了个简单的<a href="http://www.lellansin.com/node-js-express-%E9%98%B2%E7%9B%97%E9%93%BE.html" title="node.js express 防盗链原理" target="_blank">原理</a>。最近抽空把反盗链的模块好好写了一下。

<h2>安装</h2>

```text
npm install anti-leech
```

<h2>使用</h2>

```javascript
var express = require('express'),
  path = require('path'),
  app = express();
  
var AntiLeech = require('anti-leech');

// 白名单 { 域名：[ ip, ...] }
var hosts = {
  'localhost': ['127.0.0.1'],
  'localhost:8004': ['*']
};

// 反盗链类型
var exts = ['.png', '.jpg', '.jpeg', '.gif', '.swf', '.flv'];

// 盗链默认指向图片
var pictrue = "/images/default.png";

app.use(AntiLeech({
  allow: hosts,
  exts: exts,
  log: console.log, // 你也可以使用自己的方法来记录
  default: pictrue
}));

// 请在调用静态资源之前先使用反盗链模块
app.use(express.static(path.join(__dirname, 'public')));
app.set('port', process.env.PORT || 8004);

app.get('/', function(req, res) {
  res.redirect("/index.html");
});

app.listen(app.get('port'), function() {
  console.log("Express test server listening on http://localhost:" + app.get('port'));
});
```

<img src="http://cnode.qiniudn.com/Fhrj4jMzo8Nh1rcqQfJvb0Miu0SQ">
<img src="http://cnode.qiniudn.com/Fkw8Kju1aRXhsi_NKz-A-Q618wGt">
测试内容：<code>localhost:8004</code> 在白名单之中，而 <code>127.0.0.1:8004</code> 不在白名单中，所以 <code>localhost:8004</code> 下访问正常，而 <code>127.0.0.1:8004</code> 下则被重定向到指定的图片。

额，顺便说一句。。上面两张图片我是直接盗链 cnodejs.org 论坛的。。不知道他们会不会用我的反盗链模块诶。
