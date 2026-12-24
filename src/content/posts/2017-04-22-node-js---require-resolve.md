---
title: "Node.js 的 require.resolve 简介"
description: "简单的说, 在 Node.js 中使用 fs 读取文件的时候, 经常碰到要拼一个文件的绝对路径的问题 (fs 处理相对路径均以进程执行目录为准). 之前一直的方法都是, 使用 path 模块以及 dirname 变量 : 使用 require.resolve 可以简化这一过程: 此外, req..."
date: 2017-04-22T17:37:23+08:00
permalink: "/2017/04/22/node-js-的-require-resolve-简介/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 2344
---

简单的说, 在 Node.js 中使用 fs 读取文件的时候, 经常碰到要拼一个文件的绝对路径的问题 (fs 处理相对路径均以进程执行目录为准). 之前一直的方法都是, 使用 <strong>path</strong> 模块以及 <strong>__dirname</strong> 变量 :

```javascript
fs.readFileSync(path.join(__dirname, './assets/some-file.txt'));
```

使用 <strong>require.resolve</strong> 可以简化这一过程:

```javascript
fs.readFileSync(require.resolve('./assets/some-file.txt'));
```

此外, <strong>require.resolve</strong> 还会在拼接好路径之后检查该路径是否存在, 如果 resolve 的目标路径不存在, 就会抛出 <code>Cannot find module './some-file.txt'</code> 的异常. 省略了一道检查文件是否存在的工序 (fs.exists).

这个报错并不会加重你的检查负担, 毕竟使用 fs 去操作文件时, 如果发现文件不存在也会抛出异常. 反之, 通过 <strong>require.resovle</strong> 可以在提前在文件中作为常量定义, 那么在应用启动时就可以抛异常, 而不是等到具体操作文件的时候才抛异常.
