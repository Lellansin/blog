---
title: "Node.js Mongodb 密码特殊字符 @"
description: "在去年的 DB 勒索事件之后, 不少的同学开始加强 Mongodb 的安全性, 其中一种办法就是设置复杂的密码. 那么问题来了, 如果设置的密码里包含一些如 \"@\", \":\" 一样的特殊字符怎么办? mongodb://username:password@host:port/db 这种情况可能..."
date: 2017-04-08T23:23:46+08:00
permalink: "/2017/04/08/node-js-mongodb-密码特殊字符/"
lang: "zh"
categories: ["MongoDB", "Mongoose", "NodeJS"]
tags: []
wpId: 2263
---

在去年的 DB 勒索事件之后, 不少的同学开始加强 Mongodb 的安全性, 其中一种办法就是设置复杂的密码. 那么问题来了, 如果设置的密码里包含一些如 "@", ":" 一样的特殊字符怎么办?

<code>mongodb://username:password@host:port/db</code>

这种情况可能使得你的 Mongodb 连接串不能被正常解析, 并且完全有可能出现. 烦人的地方在于:

<ol>
<li>使用 "" 双引号将 password 包起来没有用</li>
<li>使用 \@ 转义也没有用</li>
</ol>

<h2>解决方案1</h2>

开启 uri_decode_auth 功能, 拼接连接串之后先 encode 一下, 然后通过 uri_decode_auth 在 driver 内部 decode 来绕过这个问题

```javascript
mongoClient.connect("mongodb://username:p%40ssword@host:port/dbname", {
    uri_decode_auth: true
    }, function(err, db) {

    }
);
```

更新 Driver 2.2.25 is a bugfix release and contains the following fixes.<br />
2.2.25 2017-03-17

之后的版本已经不需要显示指定 uri_decode_auth: true, 直接 encode 即可。

<h2>解决方案2</h2>

 

老老实实查文档, 在 options 中指明:

```javascript
mongoose.connect('mongodb://localhost/test',
                 {user: 'username', pass: 'p@ssword'},
                 callback);
```
