---
title: "ERR_INCOMPLETE_CHUNKED_ENCODING  koa node"
description: "请求突然出现了 ERR INCOMPLETE CHUNKED ENCODING 这个报错，貌似 http 返回的 chunk 跪了。虽然已经修复了，但还是没搞清楚发生了什么。 谷歌娘说在 nginx 的 location 里面加上 proxy buffering off; 然后重启 nginx..."
date: 2016-09-06T11:13:08+08:00
permalink: "/2016/09/06/err_incomplete_chunked_encoding-koa-node/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 2170
---

请求突然出现了 <font color="red">ERR_INCOMPLETE_CHUNKED_ENCODING</font> 这个报错，貌似 http 返回的 chunk 跪了。虽然已经修复了，但还是没搞清楚发生了什么。

谷歌娘说在 nginx 的 location 里面加上 <strong>proxy_buffering off;</strong> 然后重启 nginx 果然好了。

问题是，我随后注释掉这个依旧能没问题，所以是 nginx 闹脾气了需要重启？

<img src="http://www.lellansin.com/wp-content/uploads/2016/09/5628dd6ecd9fa100f371_size30_w521_h534-292x300.jpg" alt="5628dd6ecd9fa100f371_size30_w521_h534" width="292" height="300" class="alignnone size-medium wp-image-2171" />
