---
title: "Visual Studio 如何设置生成目录"
description: "设置例如生成的exe所在的文件路径 Visual C 项目 项目菜单右键->属性->生成->在 输出 路径框旁边的省略号 浏览 按钮并选择一个新生成输出目录。 Visual C++ 项目 项目菜单右键->属性->配置属性->常规->输出目录 修改为新的输出目录（左边下拉，浏览） 安装项目 项目..."
date: 2013-05-29T21:46:56+08:00
permalink: "/2013/05/29/visual-studio-如何设置生成目录/"
lang: "zh"
categories: ["Tools", "Windows"]
tags: []
wpId: 907
---

设置例如生成的exe所在的文件路径

<h1>Visual C# 项目</h1>

项目菜单右键-&gt;属性-&gt;生成-&gt;在 输出 路径框旁边的省略号 浏览 按钮并选择一个新生成输出目录。

<h1>Visual C++ 项目</h1>

项目菜单右键-&gt;属性-&gt;配置属性-&gt;常规-&gt;输出目录 修改为新的输出目录（左边下拉，浏览）

<a href="http://www.lellansin.com/wp-content/uploads/2013/05/directory_set.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/05/directory_set.jpg" alt="" title="directory_set" width="569" height="94" class="alignnone size-full wp-image-908" /></a>

<h1>安装项目</h1>

项目菜单右键-&gt;属性-&gt;输出文件名 框中为新的输出目录。

输出目录默认为：$(SolutionDir)$(Configuration)<br />
可以通过编辑查看默认的宏
