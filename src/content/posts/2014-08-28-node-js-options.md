---
title: "node.js options 模块"
description: "为了避免每次都检查参数选项，然后设置默认参数，你可以使用 options 模块来一次解决问题。通过 npm 简单安装： 使用： 输出："
date: 2014-08-28T11:52:40+08:00
permalink: "/2014/08/28/node-js-options-模块/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1909
---

为了避免每次都检查参数选项，然后设置默认参数，你可以使用 options 模块来一次解决问题。通过 npm 简单安装：

```text
npm install options
```

使用：

```javascript
var Options = require('options')

function test(opt) {
	opt = new Options({
		site: "default site",
		type: "default type",
		data: "defatul data"
	}).merge(opt);

	console.log(opt.value.site);
	console.log(opt.value.type);
	console.log(opt.value.data);
}

test({
	site: "www.lellansin.com",
	type: "blog"
});
```

输出：

```text
www.lellansin.com
blog
defatul data
```
