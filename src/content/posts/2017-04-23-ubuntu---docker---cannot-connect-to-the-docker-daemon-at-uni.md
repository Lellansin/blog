---
title: "ubuntu vps 安装 docker 失败 Cannot connect to the Docker daemon at unix:///var/run/docker.sock."
description: "详情见兴致冲冲的安装: 然后 输出: 通过 service docker restart 尝试没有变化, 查看 docker 的日志 tail -5f /var/log/upstart/docker.log 发现 所以问题是, 当前 linux 的 kernel 2.6 版本太低, 需要升级到..."
date: 2017-04-23T14:06:27+08:00
permalink: "/2017/04/23/ubuntu-安装-docker-失败-cannot-connect-to-the-docker-daemon-at-unixvarrundocker-sock/"
lang: "zh"
categories: ["Linux"]
tags: []
wpId: 2375
---

详情见兴致冲冲的安装:

```text
wget -qO- https://get.docker.com/ | sh
```

然后

```text
docker info
```

输出:

```text
Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?
```

通过 <code>service docker restart </code> 尝试没有变化, 查看 docker 的日志 <code>tail -5f /var/log/upstart/docker.log</code> 发现

```text
time="2017-04-23T01:13:59.857654612-04:00" level=fatal msg="Your Linux kernel version 2.6.32-042stab116.2 is not supported for running docker. Please upgrade your kernel to 3.10.0 or newer."
```

所以问题是, 当前 linux 的 kernel 2.6 版本太低, 需要升级到 3.10 以上. 坑爹的 vps 自带模板[捂脸] 然后基于 OpenZV 6 的 vps 默认内核是 2.6, docker 需要基于 3.x 的内核, 只有 OpenZV 7 的 vps 才支持 (基于 3.x 内核).
