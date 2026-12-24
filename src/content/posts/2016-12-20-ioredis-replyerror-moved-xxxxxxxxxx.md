---
title: "ioredis ReplyError: MOVED xxxxxx:xxxx"
description: "在 redis cluster 的情况下, 连接了错误的 redis 端口就一直报这个错..... 端口改正确就没有了..."
date: 2016-12-20T12:07:05+08:00
permalink: "/2016/12/20/ioredis-replyerror-moved-xxxxxxxxxx/"
lang: "zh"
categories: ["redis"]
tags: []
wpId: 2180
---

```bash
192.168.1.108:8023> get mykey
(error) MOVED 785 192.168.1.108:8002
```

在 redis cluster 的情况下, 连接了错误的 redis 端口就一直报这个错..... 端口改正确就没有了...

<img class="alignnone size-medium wp-image-2181" src="https://i1.wp.com/www.lellansin.com/wp-content/uploads/2016/12/20160910175306_krUMe.thumb_.700_0-300x300.jpeg" alt="20160910175306_krUMe.thumb.700_0" width="300" height="300" />
