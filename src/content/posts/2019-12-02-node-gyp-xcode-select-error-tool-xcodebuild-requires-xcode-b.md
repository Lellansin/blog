---
title: "node-gyp xcode-select: error: tool 'xcodebuild' requires Xcode, but active developer directory '/Library/Developer/CommandLineTools' is a command line tools instance"
description: "这个错误可能是由两个原因引起的。 xcode 重装 xcode 参见 https://github.com/nodejs/node-gyp/issues/569 node-gyp 重装 node-gyp。例如直接用 nvm 装一个新版的 node 即可。"
date: 2019-12-02T10:24:22+08:00
permalink: "/2019/12/02/node-gyp-xcode-select-error-tool-xcodebuild-requires-xcode-but-active-developer-directory-library-developer-commandlinetools-is-a-command-line-tools-instance/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 2518
---

这个错误可能是由两个原因引起的。

 

<h2>xcode</h2>

重装 xcode

```text
$ sudo rm -rf /Library/Developer/CommandLineTools
$ xcode-select --install
```

参见 https://github.com/nodejs/node-gyp/issues/569

<h2>node-gyp</h2>

重装 node-gyp。例如直接用 nvm 装一个新版的 node 即可。
