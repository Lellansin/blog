---
title: "node.js Mongodb parseError occured 导致连接断开"
description: "情况：node.js 使用原生 mongodb 依赖查询。 最近日志收到如下报错： 查询 mongodb 日志如下： 报错之后客户端与mongodb之间的连接断开。 谷歌了不少老外的情况看到 http://stackoverflow.com/questions/19546561/node-mo..."
date: 2015-12-29T18:32:42+08:00
permalink: "/2015/12/29/node-js-mongodb-parseerror-occured-导致连接断开/"
lang: "zh"
categories: ["MongoDB", "NodeJS"]
tags: []
wpId: 2130
---

情况：node.js 使用原生 mongodb 依赖查询。

最近日志收到如下报错：

```text
[2015-12-28 21:00:01.848] [ERROR] console - [Error: parseError occured]
Error: parseError occured
    at null.<anonymous> (/data/game_server_142/node_modules/mongodb/lib/mongodb/connection/connection_pool.js:198:34)
    at emit (events.js:98:17)
    at Socket.<anonymous> (/data/game_server_142/node_modules/mongodb/lib/mongodb/connection/connection.js:411:20)
    at Socket.emit (events.js:95:17)
    at Socket.<anonymous> (_stream_readable.js:764:14)
    at Socket.emit (events.js:92:17)
    at emitReadable_ (_stream_readable.js:426:10)
    at emitReadable (_stream_readable.js:422:5)
    at readableAddChunk (_stream_readable.js:165:9)
    at Socket.Readable.push (_stream_readable.js:127:10)
```

查询 mongodb 日志如下：

```text
Mon Dec 28 21:00:00 [conn72] query game_142.player query: { ... 查询 ... } nscanned:101 nreturned:101 reslen:1374301 146ms
Mon Dec 28 21:00:01 [conn72] getmore game_142.player query: { ... 查询 ... } cursorid:5517049421632407939 nreturned:427 reslen:4201834 688ms
Mon Dec 28 21:00:01 [conn71] end connection 10.105.50.74:59131
Mon Dec 28 21:00:01 [conn72] SocketException handling request, closing client connection: 9001 socket exception [2] server [10.105.50.74:59132]
Mon Dec 28 21:00:01 [conn74] end connection 10.105.50.74:59134
Mon Dec 28 21:00:01 [conn70] end connection 10.105.50.74:59130
Mon Dec 28 21:00:01 [conn73] end connection 10.105.50.74:59133
```

报错之后客户端与mongodb之间的连接断开。

谷歌了不少老外的情况看到 <a target="_blank" href="http://stackoverflow.com/questions/19546561/node-mongodb-error-connection-closed-due-to-parseerror">http://stackoverflow.com/questions/19546561/node-mongodb-error-connection-closed-due-to-parseerror</a> 这一篇的情况基本与博主碰到的情况相同。

里面提到 <strong>"The production Mongo driver throws away all errors in a catch block."</strong> 然后后面说 node 的原生 npm 模块 mongodb 在它的 1.4 版本里面修复了这个问题。

随后检查了下 node_modules/mongodb/package.json 发现版本确实是新的，不过顺着版本思路检查，发现运维新搭的 mongod server 的版本是 2.0.x 而目前公司服务器用的 mongod 版本是 3.0.3，于是升级 mongod 之后解决了。（真是没有一点点防备啊 (╯‵□′)╯︵┻━┻）
