---
title: "Sublime Text 2 编译和运行 Nodejs"
description: "这个简单，文章凑个数。 用 ST2 打开 js 文件。 选择：Tools -> Build System -> New Build System 然后输入： 保存为 NodeJs.sublime-build 然后在 Tools -> Build System 中选择刚刚添加的 NodeJs 接..."
date: 2013-07-25T17:01:14+08:00
permalink: "/2013/07/25/sublime-text-2-编译和运行-nodejs/"
lang: "zh"
categories: ["NodeJS", "Tools"]
tags: []
wpId: 1183
---

这个简单，文章凑个数。<br />
用 ST2 打开 js 文件。

选择：Tools -&gt; Build System -&gt; New Build System

然后输入：

```text
{
	"cmd": ["node", "$file"]
}
```

保存为 NodeJs.sublime-build 然后在 Tools -&gt; Build System 中选择刚刚添加的 NodeJs<br />
接着我们的js随便写个hello

```text
console.log("hello world");
```

通过 Tools -&gt; Build (Ctrl+B) 来编译，我们来看看效果：

<a href="http://www.lellansin.com/wp-content/uploads/2013/07/nodejs-sublimetext2.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/07/nodejs-sublimetext2.jpg" alt="" title="nodejs-sublimetext2" width="503" height="407" class="alignnone size-full wp-image-1184" /></a>

PS：<font>如果编译无效果可以重启ST2再试一次</font>
