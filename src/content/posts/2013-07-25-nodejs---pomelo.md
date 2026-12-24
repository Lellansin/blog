---
title: "nodejs 安装 pomelo"
description: "如果是Windows系统，请确保你的Windows系统包含源码编译工具。Node.js的源码主要由C++代码和JavaScript代码构成，但是却用gyp工具来做源码的项目管理，该工具采用Python语言写成的。在Windows平台上，Node.js采用gyp来生成Visual Studio..."
date: 2013-07-25T14:41:00+08:00
permalink: "/2013/07/25/nodejs-安装-pomelo/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1177
---

如果是Windows系统，请确保你的Windows系统包含源码编译工具。Node.js的源码主要由C++代码和JavaScript代码构成，但是却用gyp工具来做源码的项目管理，该工具采用Python语言写成的。在Windows平台上，Node.js采用gyp来生成Visual Studio Solution文件，最终通过VC++的编译器将其编译为二进制文件。所以，在安装之前请确保你的Windows系统满足以下两个条件：

Python(2.5&lt;version&lt;3.0)。
VC++ 编译器，包含在Visual Studio 2010中（VC++ 2010 Express亦可）。
使用npm(node包管理工具)全局安装pomelo:

```text
#如果是apt-get安装的node，需要单独安装g++，node的版本建议为0.8系列
npm install pomelo -g
```

可以通过命令git clone https://github.com/NetEase/pomelo.git下载源代码（如果你有git的话）。

好吧，上面是<a href="https://github.com/NetEase/pomelo/wiki/pomelo%E5%BF%AB%E9%80%9F%E4%BD%BF%E7%94%A8%E6%8C%87%E5%8D%97" rel="nofollow">官方使用指南</a>上的描述这里说下博主的曲折安装经历

<h1>windows xp</h1>
首先是博主在 xp操作系统 的安装情况，先是最开始的安装的时候没反应然后琢磨了一整子之后先装了 <a href="http://www.lellansin.com/nodejs-%E5%AE%89%E8%A3%85-socket-io.html" title="socket.io 安装过程">socket.io</a> 然后再执行：

```bash
npm install pomelo -g
```

居然就装好了，太顺利了反而有些不习惯，安装好了之后通过运行 “--help” 查看一下帮助

```bash
E:node>pomelo --help

  Usage: pomelo [action] [option]

  Options:
  init  [path]        create new application
  start [option]      start the application
  list                list server information
  stop                stop the application
  kill  [--force]     kill the application
  --version             output framework version
  --help                output help information
  [option]            developement(default)/production --daemon
```

<h1>windows 7 x64</h1>
xp上皆大欢喜的样子，接下来就要说博主苦逼的 win7 64位 安装史了

```bash
npm install pomelo
```

先是执行安装的时候很快就一片红，接着博主按照 xp 上的老路先去安装 <a href="http://www.lellansin.com/nodejs-%E5%AE%89%E8%A3%85-socket-io.html" title="socket.io 安装过程">socket.io</a> 然后在执行一遍install，结果报错少了很多，却出现了一个新错误：
<img src="http://bbs.nankai.edu.cn/data/uploads/picture/image/20130613/20130613105143_62235.jpg" alt="pomelo社区上的报错示意图，没看见也没关系">
错误内容：<font color="red">fatal error C1083: 无法打开包括文件:“v8.h”: No such file or directory</font>

研究好一阵子，最后的解决方案是 Python 2.7 重新默认安装（win7电脑上没默认安装），node从原本的 v0.10.13 刷成了 v0.8.9 而且是32位的 （据说是0.10.x上不支持 v8-profiler 的原因）。随后博主继续执行 install，然后时不时通过 npm list 来查看模块列表中是不是出现了 pomelo，有的时候碰到心急的也用上述 socket.io 安装过程中的办法手动装过几个依赖，总之一阵鸡飞狗跳之后在 npm list 上终于找到 pomelo 的身影。

于是各位以为终于装好了？其实我也以为我装好了，但是我一运行却发现：

```bash
E:node>pomelo
'pomelo' 不是内部或外部命令，也不是可运行的程序
或批处理文件。
```

如果你安装好了，那么恭喜你。如果出现了同博主一样的问题也不用着急。
这个问题倒是让博主反复的重装了几遍最后执行 install pomelo 的时候都只有寥寥几个 http 请求（这意味着依赖模块都已安装好了），于是我变换了战略开始翻起了 node_modules 文件夹。

通过观察 node_modules/pomelo 下的 Makefile 发现 pomelo 安装最后生成的文件是保存在 /node_modules/.bin/ 目录下，接着到 /node_modules/.bin/ 目录下发现了 pomelo 和 pomelo.cmd 这两个文件，再具体就不说了，总之最后的结论就是：

```bash
E:node>pomelo --help
'pomelo --help' 不是内部或外部命令，也不是可运行的程序
或批处理文件。
```

上述方式不行的话，这样就可以了：

```bash
E:node>node E:nodenode_modulespomelobinpomelo --help

  Usage: pomelo [action] [option]

  Options:
  init  [path]        create new application
  start [option]      start the application
  list                list server information
  stop                stop the application
  kill  [--force]     kill the application
  --version             output framework version
  --help                output help information
  [option]            developement(default)/production --daemon
```

用全路径，虽然麻烦了一点，但是好歹可以用了，像初始化命令的话就这样吧

```bash
E:node>node E:nodenode_modulespomelobinpomelo init E:nodepomelo_demo
```

觉得麻烦的话也可以自己写个exe，然后添加到 path 来省略那一串路径（以前的程序员倒是挺喜欢做这种事情的）。

官方环境测试全文：<a href="http://nodejs.netease.com/topic/515279a0b5a2705b5a000983">game server test</a>
对了，顺便提一句，博主运行官方的测试例子貌似用IE8没反应，换了 firefox 才弹出来一个 ok 的提示。
