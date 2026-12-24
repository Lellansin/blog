---
title: "Mac docker-machine: Error with pre-create check: \"exit status 126\""
description: "126 是没有安装 VirtualBox 的报错. 如果你想安装是可以通过如下命令安装: 不过需要了解的是 Docker for Mac 默认是没有使用 VirtualBox 而是使用了 HyperKit, 所以是不用建立 VirtualBox 来做 service. 如果你需要改什么配置可以..."
date: 2017-04-26T00:02:28+08:00
permalink: "/2017/04/26/mac-docker-machine-error-with-pre-create-check-exit-status-126/"
lang: "zh"
categories: ["未分类"]
tags: []
wpId: 2396
---

126 是没有安装 VirtualBox 的报错. 如果你想安装是可以通过如下命令安装:

```text
if ! type "brew" > /dev/null; then
  ruby -e "$(curl -fsSL https://raw.github.com/Homebrew/homebrew/go/install)";
fi
brew tap phinze/homebrew-cask && brew install brew-cask;
brew cask install vagrant;
brew cask install virtualbox;
```

不过需要了解的是 Docker for Mac 默认是没有使用 VirtualBox 而是使用了 HyperKit, 所以是不用建立 VirtualBox 来做 service. 如果你需要改什么配置可以直接通过 docker for Mac 的 Docker -&gt; Preferences 去改.
