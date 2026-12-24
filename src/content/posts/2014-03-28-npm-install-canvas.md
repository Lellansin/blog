---
title: "npm install canvas"
description: "Ubuntu Windows 1.安装 python (2.7推荐) C:python27 加入 Path 2.安装 visual studio 2010 (Visual C++ 2010 Express也可以) 3.下载 GTK 图形包( Ftp地址 ), 解压缩到 C:GTK, 并将 C:..."
date: 2014-03-28T17:44:46+08:00
permalink: "/2014/03/28/npm-install-canvas/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1653
---

<h1>Ubuntu</h1>

```text
$ sudo apt-get update 
$ sudo apt-get install libcairo2-dev libjpeg8-dev libpango1.0-dev libgif-dev build-essential g++
$ (sudo) npm install canvas
```

<h1>Windows</h1>

1.安装 python (2.7推荐) C:python27 加入 Path<br />
2.安装 visual studio 2010 (Visual C++ 2010 Express也可以)<br />
3.下载 GTK 图形包(<a href="http://www.filewatcher.com/m/gtk+-bundle_2.24.10-20120208_win32.zip.24700662-0.html" target="_blank" rel="nofollow">Ftp地址</a>), 解压缩到 C:GTK, 并将 C:GTKbin 加入 path

若显示Unable to load shared library 则可能是 GTKbin 目录未在PATH路径中,添加上即可.

参见:<a href="https://github.com/LearnBoost/node-canvas/wiki/Installation---Windows" target="_blank" rel="nofollow">Installation---Windows</a>

<h1>Test</h1>

```javascript
var canvas = require('canvas');
```

没有错误信息则安装成功.
