---
title: "node.js express 防盗链"
description: "本文代码已经上传 npm，通过如下代码安装： 目前版本已经更新，新的成熟版本的使用参见 node.js express 防盗链模块 express-anti-leech 旧版的示意： 旧版实际原理很简单，所以除了核心内容就不赘述了，见如下： antiLeech.js 在 express 的 a..."
date: 2014-03-21T14:36:54+08:00
permalink: "/2014/03/21/node-js-express-防盗链/"
lang: "zh"
categories: ["NodeJS"]
tags: ["express"]
wpId: 1641
---

本文代码已经上传 npm，通过如下代码安装：

```text
npm install express-anti-leech
```

目前版本已经更新，新的成熟版本的使用参见 <a href="http://www.lellansin.com/node-js-express-%e9%98%b2%e7%9b%97%e9%93%be%e6%a8%a1%e5%9d%97-anti-leech.html" title="node.js express 防盗链模块 anti-leech" target="_blank">node.js express 防盗链模块 express-anti-leech</a>

旧版的示意：

```javascript
var express = require('express'),
var AntiLeech = require('express-anti-leech');

var app = express();

app.use(AntiLeech()); // 确保在 静态资源之前调用
app.use(express.static(path.join(__dirname, 'public')));

// ...
```

旧版实际原理很简单，所以除了核心内容就不赘述了，见如下：

antiLeech.js

```javascript
var url = require('url');
var path = require('path');

// 防盗链类型
var img = [ '.png', '.jpg', '.jpeg', '.gif', '.swf', '.flv' ];
// 允许访问域名
var host = ['localhost:3001', 'localhost'];

module.exports = function(req, res, next) {
	var referer = req.headers.referer;
	var url = req.url;

	if (filter(url)) {
		if (!isTrustSite(referer)) {
			res.send('');
			return;
		}
	}

	next();
};

// 信任域名
var isTrustSite = function(referer) {
	// referer 未指定不信任
	if (!referer) {
		return false;
	}
	var url_obj = url.parse(referer);
	for (var i = 0; i < host.length; i++) {
		if (url_obj.host == host[i]) {
			return true;
		}
	}
	return false;
};

// 防止类型
var filter = function(url) {
	var ext = path.extname(url);
	for (var i = 0; i < img.length; i++) {
		if (ext == img[i]) {
			return true;
		}
	}
	return false;
};
```

在 express 的 app.js 中调用：

```javascript
var express = require('express');
var app = express();
var antiLeech = require('./lib/antiLeech');

app.configure(function () {
    app.use(express.methodOverride());
    app.use(express.urlencoded());
    app.use(express.json());
    app.use(antiLeech);  // 调用防盗链
    // ...
});
```
