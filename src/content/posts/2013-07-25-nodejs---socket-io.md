---
title: "nodejs 安装 socket.io"
description: "前置条件： 确保安装 python 2.7 （默认目录） 确保安装 visual stduio 2008 或以上 （博主是 visual studio 2010） 其他信息： 博主测试系统：xp、win7 x64 node 版本：v0.10.13 开始安装： 最开始的时候照着 socket.i..."
date: 2013-07-25T13:44:20+08:00
permalink: "/2013/07/25/nodejs-安装-socket-io/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 1172
---

前置条件：<br />
确保安装 python 2.7 （默认目录）<br />
确保安装 visual stduio 2008 或以上 （博主是 visual studio 2010）

其他信息：<br />
博主测试系统：xp、win7 x64<br />
node 版本：v0.10.13

开始安装：<br />
最开始的时候照着<a href="http://socket.io/#how-to-use" rel="nofollow">socket.io</a>官网上的方法就直接

```bash
npm install socket.io
```

运行之后没有报错，也没有什么提示，拿着官网上的例子运行结果还报错说模块未找到，各种汗颜。

```bash
npm list
```

运行查看了一下，也发现没有安装任何包。然后仔细研究了安装的信息半天最后把目光聚焦在安装时最后出现的信息上：

```text
├── base64id@0.1.0
├── policyfile@0.0.4
├── redis@0.7.3
└── socket.io-client@0.9.16 (xmlhttprequest@1.4.2, uglify-js@1.2.5, active-x-obfuscator@0.0.1, ws@0.4.27)
```

琢磨一会，看到上面有个 @ + 版本号，就弱弱的在想这个莫不是缺少的依赖项，然后就尝试了一下，结果安装成功了。

```bash
npm install base64id@0.1.0
npm install policyfile@0.0.4
npm install redis@0.7.3
npm install socket.io-client@0.9.16
npm install xmlhttprequest@1.4.2
npm install uglify-js@1.2.5
npm install active-x-obfuscator@0.0.1
npm install ws@0.4.27
npm install tinycolor@0.0.1
npm install options@0.0.5
npm install commander@0.6.1
npm install ws@0.4.27
npm install ws@0.4.27
npm install socket.io
npm list
```

以上是博主中间碰到的可能会依赖到的包，各位可以直接复制然后在cmd上粘贴即可。

好吧，研究了一阵子之后发现貌似不是要手动安装挨个依赖包的问题，而是最开始的时候不记得在哪里看到的用的是

```bash
npm install -g socket.io
```

```bash
npm list     # 查找不到的原因是因为全局安装
npm list -g  # 这样才能查看到全局的模块
```

结果本地测试就不行，说找不到模块

```bash
npm install socket.io
```

这样本地就能找到模块了，npm有自带的查找依赖包然后安装的功能，上面的就留个纪念放在这里了。
