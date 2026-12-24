---
title: "ld: library not found for -lgcc_s.10.5 在 Mac 下 NPM 编译安装的常见错误"
description: "情况：通过 Node 的 NPM 编译安装某些模块的时候报错： 解决方案： 到 AppStore 中安装 XCode 7。装完以后，打开 XCode 并且接受 license 协议。更新之后，node-gyp 编译就没有这个问题了。"
date: 2015-11-11T19:45:58+08:00
permalink: "/2015/11/11/ld-library-not-found-for-lgcc_s-10-5-在-mac-下-npm-编译安装的常见错误/"
lang: "zh"
categories: ["Mac osx", "NodeJS", "Tools"]
tags: []
wpId: 2126
---

情况：通过 Node 的 NPM 编译安装某些模块的时候报错：

```text
ld: library not found for -lgcc_s.10.5  
clang: error: linker command failed with exit code 1 (use -v to see invocation)  
```

解决方案：<br />
到 AppStore 中安装 XCode 7。装完以后，打开 XCode 并且接受 license 协议。更新之后，node-gyp 编译就没有这个问题了。
