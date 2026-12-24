---
title: "linux tar not in gzip format"
description: "解压文件时出现如下问题： 可以考虑将 z 参数换成 j参数问题解决, ( bz2格式用j, gz格式用z ) 如果都不行的话就直接 不过这样解压的速度有点慢，可以考虑使用 nohup 将命令转到后台, 避免终端超时"
date: 2014-04-14T07:48:25+08:00
permalink: "/2014/04/14/linux-tar-not-in-gzip-format/"
lang: "zh"
categories: ["Linux"]
tags: []
wpId: 1686
---

解压文件时出现如下问题：

```text
$ tar -zxvf ./lellansin.tar.gz
gzip: stdin: not in gzip format
tar: Child returned status 1
tar: Error is not recoverable: exiting now
```

可以考虑将 z 参数换成 j参数问题解决, ( bz2格式用j, gz格式用z ) 如果都不行的话就直接

```text
tar -xvf ./lellansin.tar.gz
```

不过这样解压的速度有点慢，可以考虑使用 nohup 将命令转到后台, 避免终端超时

```text
nohup tar -xvf ./lellansin.tar.gz &
```
