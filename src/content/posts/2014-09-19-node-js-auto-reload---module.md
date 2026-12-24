---
title: "node.js auto reload 无重启更新 module"
description: "原本一直很烦恼 node.js 中 require 的缓存问题, 更新总是要重启一遍才行. 现在使用 auto-reload 更新配置表或者文件终于不用重启服务器了. 加载的模块可以再规定时间自动重启. 如果你在开发新项目, 你可以设置 1s 重启一次, 这样就可以实现无间隙的测试. 如果你在..."
date: 2014-09-19T11:59:03+08:00
permalink: "/2014/09/19/node-js-auto-reload-无重启更新-module/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1948
---

原本一直很烦恼 node.js 中 require 的缓存问题, 更新总是要重启一遍才行. 现在使用 auto-reload 更新配置表或者文件终于不用重启服务器了.<br />
加载的模块可以再规定时间自动重启. 如果你在开发新项目, 你可以设置 1s 重启一次, 这样就可以实现无间隙的测试. 如果你在服务端为你的应用使用配置文件, 你也可以设置 1天重启一次配置表, 这样改完服务器配置之后在指定的时间会自动生效, 不用重启服务器了.

<h2>安装</h2>

```text
npm install auto-reload
```

<h2>示例</h2>
data.json

```text
{ "name" : "Alan" }
```

test.js

```javascript
var fs = require('fs');
var reload = require('auto-reload');
var data = reload('./data', 3000); // 每 3秒重新加载一次

// 每秒输出一次 data.json
setInterval(function() {
    console.log(data);
}, 1000);

// 每 3 秒更新一次 data.json 文件
setInterval(function() {
    var data = '{ "name":"' + Math.random() + '" }';
    fs.writeFile('./data.json', data);
}, 3000);
```

输出:

```text
{ name: 'Alan' }
{ name: 'Alan' }
{ name: 'Alan' }
{ name: 'Alan' }
{ name: 'Alan' }
{ name: '0.8272748321760446' }
{ name: '0.8272748321760446' }
{ name: '0.8272748321760446' }
{ name: '0.07935990858823061' }
{ name: '0.07935990858823061' }
{ name: '0.07935990858823061' }
{ name: '0.20851597073487937' }
{ name: '0.20851597073487937' }
{ name: '0.20851597073487937' }
```

Github: https://github.com/Lellansin/node-reload

如果该模块在使用过程中有 BUG, 或者有改进的意见可以直接在博主的博客上留言. 博主会及时处理.
