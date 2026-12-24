---
title: "Docker Get https://registry-1.docker.io/v2: net/http: request canceled while waiting for connectio"
description: "解决方案： 检查 DNS 配置。（我删除了原有默认分配的 DNS 地址换成了 8.8.8.8, 8.8.4.4, 114.114.114.114 之后就好了"
date: 2017-12-30T14:18:58+08:00
permalink: "/2017/12/30/docker-get-https-registry-1-docker-io-v2-net-http-request-canceled-while-waiting-for-connectio/"
lang: "zh"
categories: ["Tools"]
tags: []
wpId: 2496
---

```text
docker pull rabbitmq
Using default tag: latest
Error response from daemon: Get https://registry-1.docker.io/v2/: net/http: request canceled while waiting for connection (Client.Timeout exceeded while awaiting headers)
```

解决方案：

检查 DNS 配置。（我删除了原有默认分配的 DNS 地址换成了 8.8.8.8, 8.8.4.4, 114.114.114.114 之后就好了
