---
title: "0% Connecting to archive.ubuntu.com"
description: "通过 apt-get 安装模块或者 update 的时候出现的日志。解决方案 找到 删除 precedence ::ffff:0:0/96 100 之前的 号即可。"
date: 2018-03-26T14:05:45+08:00
permalink: "/2018/03/26/0-connecting-to-archive-ubuntu-com/"
lang: "zh"
categories: ["Linux"]
tags: []
wpId: 2501
---

通过 apt-get 安装模块或者 update 的时候出现的日志。解决方案

```text
sudo vim /etc/gai.conf
```

找到

```text
# precedence     
#    Add another rule to the RFC 3484 precedence table.  See section 2.1
#    and 10.3 in RFC 3484.  The default is:
#
#precedence  ::1/128       50
#precedence  ::/0          40
#precedence  2002::/16     30
#precedence ::/96          20
#precedence ::ffff:0:0/96  10
#
#    For sites which prefer IPv4 connections change the last line to
#
# 此处解开下行注释
#precedence ::ffff:0:0/96  100
```

删除 <code>#precedence ::ffff:0:0/96  100</code> 之前的 # 号即可。
