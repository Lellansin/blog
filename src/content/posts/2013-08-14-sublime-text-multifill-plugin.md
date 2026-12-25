---
title: "推荐一款 sublime text 插件 MultiFill 多处填充(更新)"
description: "当初被ST的选中多处同时编辑的功能吸引，后来发现同时编辑多处也有些不足的地方，比如希望同时在多处写不同的东西，所以就写了这个插件。 这个插件的功能是可以同时给多处填充不同的东西，可以是自增的数字、可以是英文字母、罗马数字、姓名、性别等等……具体可以自己在配置文件中设置，拓展性很强..."
date: 2013-08-14T22:25:03.499000+08:00
permalink: "/2013/08/14/sublime-text-multifill-plugin/"
lang: "zh"
categories: ["Tools"]
tags: ["Sublime Text"]
---

当初被ST的选中多处同时编辑的功能吸引，后来发现同时编辑多处也有些不足的地方，比如希望同时在多处写不同的东西，所以就写了这个插件。

这个插件的功能是可以同时给多处填充不同的东西，可以是自增的数字、可以是英文字母、罗马数字、姓名、性别等等……具体可以自己在配置文件中设置，拓展性很强，支持有序插入和无序插入两种方式。可以提高编写 html、sql 等文件的效率

新加入新功能，通过[ctrl+m] [ctrl+i]可以直接输入表达式来插入值，在出现的输入框中输入的你的公式即可： 

<pre>
y = 2000 - 10x
</pre>

这个条公式就会在你选中的多处中依次填充 2000 1990 1980 ... 等等

通过 package control 搜索 MultiFill 可直接安装

使用截图（可能看不见）：
![自动填充数字截图](/images/sublime-text-multifill-plugin/6e2ba7cca2.png)
![自动填充姓名截图](/images/sublime-text-multifill-plugin/959f88f9eb.png)
![随机填充性别截图](/images/sublime-text-multifill-plugin/9cbad2da3a.png)

更多詳細內容可以到 github 上查看: [https://github.com/Lellansin/MultiFill](https://github.com/Lellansin/MultiFill)

---

> 本文最初发布于 CNode 社区：[https://cnodejs.org/topic/4514](https://cnodejs.org/topic/4514)

