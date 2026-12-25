---
title: "jade 在 script下写判断遇到的问题(已解决)"
description: "编写 jade 的时候碰到这种： block content p some text... div.test - console.log('服务端输出') script. console.log('这里是客户端JS') - console.log('依旧跑到客户端去了') 花了一..."
date: 2014-03-13T16:16:12.499000+08:00
permalink: "/2014/03/13/jade-script-if-statement-issue/"
lang: "zh"
categories: ["NodeJS"]
tags: ["Node.js", "Jade"]
---

编写 jade 的时候碰到这种：

    block content
      p some text...
      div.test
      - console.log('服务端输出')
        script.
          console.log('这里是客户端JS')
          - console.log('依旧跑到客户端去了')


花了一点时间想到了：

    block content
      p some text...
      div.test
      - console.log('服务端输出')
        script
          | console.log('这里是客户端JS')
          - if (!!user) {
          | console.log('已登录的 JS');
          - } else {
          | console.log('未登录的 JS');
          - }

---

> 本文最初发布于 CNode 社区：[https://cnodejs.org/topic/6428](https://cnodejs.org/topic/6428)

