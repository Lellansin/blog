---
title: "node.js express 使用 redis 存储 session"
description: "使用 redis 存储 session 的好处在于： 1.多进程间 session 可以共存 2.网站重启用 session 依旧还在，测试的时候不用重新登录了 关于 RedisStore 的更多选项以及信息请参见 https://github.com/visionmedia/connect-..."
date: 2014-04-25T16:09:15+08:00
permalink: "/2014/04/25/nodejs-express-使用-redis-存储-session/"
lang: "zh"
categories: ["NodeJS"]
tags: ["express"]
wpId: 1725
---

使用 redis 存储 session 的好处在于：<br />
1.多进程间 session 可以共存<br />
2.网站重启用 session 依旧还在，测试的时候不用重新登录了

```javascript
var express = require('express');
var RedisStore = require('connect-redis')(express.session);
var app = express();

// 设置 Cookie
app.use(express.cookieParser('keyboard cat'));

// 设置 Session
app.use(express.session({
    store: new RedisStore({
        host: "192.168.108.46",
        port: 6379,
        ttl: 1800 // 过期时间
    }),
    secret: 'keyboard cat'
}))

app.get("/", function(req, res) {
    var session = req.session;
    session.count = session.count || 0;
    var n = session.count++;
    res.send('hello, session id:' + session.id + ' count:' + n);
});

app.listen(3002);

console.log('Web server has started on http://127.0.0.1:3002/');
```

关于 RedisStore 的更多选项以及信息请参见 <a target="_blank" href="https://github.com/visionmedia/connect-redis">https://github.com/visionmedia/connect-redis</a>
