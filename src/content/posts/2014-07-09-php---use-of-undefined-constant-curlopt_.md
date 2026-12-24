---
title: "php 报错 Use of undefined constant CURLOPT_*"
description: "碰到诸如 这类 Use of undefined constant CURLOPT 错误的时候。 打开 php.ini 中 php curl 的拓展，然后重启服务器，即可。"
date: 2014-07-09T14:47:16+08:00
permalink: "/2014/07/09/php-报错-use-of-undefined-constant-curlopt_/"
lang: "zh"
categories: ["php"]
tags: []
wpId: 1785
---

碰到诸如

```text
Notice: Use of undefined constant CURLOPT_PROTOCOLS - assumed 'CURLOPT_PROTOCOLS' in /home/john/public_html/test/test.php on line 9

Notice: Use of undefined constant CURLPROTO_SFTP - assumed 'CURLPROTO_SFTP' in /home/john/public_html/test/test.php on line 9
```

这类 Use of undefined constant CURLOPT_* 错误的时候。

打开 php.ini 中 php_curl 的拓展，然后重启服务器，即可。
