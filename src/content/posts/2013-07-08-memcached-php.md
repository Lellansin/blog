---
title: "memcached php 安装"
description: "windows memcache 下载 1.根据 php 版本（如 5.2 或 5.3） 拷贝 php memcache.dll 到 php 的 ext 目录下（例如博主的是：C:wampbinphpphp5.3.8ext） 2.cmd切换到memcache的目录下运行memcached.ex..."
date: 2013-07-08T10:44:50+08:00
permalink: "/2013/07/08/memcached-php-安装/"
lang: "zh"
categories: ["php", "Tools"]
tags: []
wpId: 1067
---

<h2>windows</h2>

<a href="https://memcached.org/" target="_blank" rel="noopener noreferrer">Memcached 官方网站</a> ｜ <a href="https://pecl.php.net/package/memcache" target="_blank" rel="noopener noreferrer">PECL php-memcache 扩展官方页</a>

1.根据 php 版本（如 5.2 或 5.3） 拷贝 php_memcache.dll 到 php 的 ext 目录下（例如博主的是：C:wampbinphpphp5.3.8ext）

2.cmd切换到memcache的目录下运行memcached.exe

```bash
memcached -d install
memcached -d start
```

3.修改 php.ini 添加拓展在  Dynamic Extensions 下面添加 

```bash
extension=php_memcache.dll
```

4.重启, 到phpinfo中查看是否有memcache
