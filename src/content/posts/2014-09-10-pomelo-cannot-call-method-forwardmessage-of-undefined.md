---
title: "pomelo Cannot call method 'forwardMessage' of undefined"
description: "报错信息: Pomelo Club 上有些说法是前端服务器将消息转发到其它服务器过程中出现问题，rpc失败。或者可能是 handler 拼错。 博主检查发现在 servers.json 中普通 server 如果配置了 \"frontend\":true 就会出现这个问题. 尝试把 fronten..."
date: 2014-09-10T14:49:29+08:00
permalink: "/2014/09/10/pomelo-cannot-call-method-forwardmessage-of-undefined/"
lang: "zh"
categories: ["NodeJS"]
tags: ["pomelo"]
wpId: 1929
---

报错信息:

```text
[2014-09-10 14:32:45.315] [DEBUG] pomelo - [E:svnxjmhtrunksrcservergame-servernode_modulespomelolibcomponents
connector.js] [connector-server-1] handleMessage session id: 1, msg: {"id":10,"type":0,"compressRoute":0,"route":"user.u
serHandler.login","body":"{username:'alan_1', password:'123456', dev_id:'6984654'}"}
[2014-09-10 14:32:45.320] [ERROR] pomelo - [E:svnxjmhtrunksrcservergame-servernode_modulespomelolibserverserv
er.js] fail to forward message:TypeError: Cannot call method 'forwardMessage' of undefined
    at doForward (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibserverserver.js:334:50)
    at dispatch (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibserverserver.js:103:7)
    at next (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibcommonservicefilterService.js:50:7)
    at Service.beforeFilter (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibcommonservicefilterServi
ce.js:65:3)
    at beforeFilter (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibserverserver.js:242:8)
    at pro.globalHandle (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibserverserver.js:112:3)
    at Component.globalHandle (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibcomponentsserver.js:74:
14)
    at handleMessage (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibcomponentsconnector.js:295:15)
    at null.<anonymous> (E:svnxjmhtrunksrcservergame-servernode_modulespomelolibcomponentsconnector.js:239:5)

    at EventEmitter.emit (events.js:95:17)
```

Pomelo Club 上有些说法是前端服务器将消息转发到其它服务器过程中出现问题，rpc失败。或者可能是 handler 拼错。<br />
博主检查发现在 servers.json 中普通 server 如果配置了 "frontend":true 就会出现这个问题. 尝试把 frontend 去掉或者改成 false 就正常了.
