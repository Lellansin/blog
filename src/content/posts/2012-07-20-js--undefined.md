---
title: "js 判断undefined类型"
description: "if (reValue == undefined){ alert( \"undefined\" ); } // 无法判断，使用typeof if ( typeof (reValue) == \"undefined\" ) { alert( \"undefined\" ); } typeof 返回的是字符串..."
date: 2012-07-20T07:32:00+08:00
permalink: "/2012/07/20/js-判断undefined类型/"
lang: "zh"
categories: ["Javascript"]
tags: []
wpId: 770
---


```text
    if (reValue == undefined){ alert("undefined"); } // 无法判断，使用typeof
    if (typeof(reValue) == "undefined") { alert("undefined"); } 
```
typeof 返回的是字符串，有六种可能："number"、"string"、"boolean"、"object"、"function"、"undefined"

undefined的获得，两种方法 第一种是void 0  第二种是自己写空函数获得返回值

如：var undefined = (function(){})();
