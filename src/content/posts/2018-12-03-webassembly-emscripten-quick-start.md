---
title: "WebAssembly 入门：使用 Emscripten 工具链快速开始"
description: "记录安装与配置 Emscripten 工具链，并将第一个 C 程序编译运行为 WebAssembly 的完整步骤。"
date: 2018-12-03T10:00:00+08:00
permalink: "/2018/12/03/webassembly-emscripten-quick-start/"
lang: "zh"
categories: ["C/C++"]
tags: ["WebAssembly", "Emscripten", "C/C++"]
---

> 本文整理自 2018 年语雀学习笔记，记录使用 Emscripten 工具链将 C/C++ 编译为 WebAssembly 的快速上手步骤。

## [](#downloading-the-toolchain)下载工具链

从 C/C++ 到 WebAssembly 的预编译工具链可以简单的从 Github 获得安装：

```bash
$ git clone https://github.com/juj/emsdk.git
$ cd emsdk
$ ./emsdk install latest
$ ./emsdk activate latest
```

### [](#prerequisites)先决条件

- **Git**

<!-- -->

- **CMake**

<!-- -->

- **Host system compiler**. 在 Linux, [安装 GCC](https://askubuntu.com/questions/154402/install-gcc-on-ubuntu-12-04-lts). 在 OS X, [安装 Xcode](https://itunes.apple.com/us/app/xcode/id497799835). 在 Windows, 安装 [Visual Studio 2015](https://www.visualstudio.com/downloads/) 或者更新版。

<!-- -->

- **Python 2.7.x**

装好以后，确保 `git`, `cmake` 和 `python` 都在 PATH 路径中可以访问。技术上来说，CMake 和 system compiler 可能是不需要的，如果你用预编译器的话。但是开发的选项可能会因为缺少这两个东西而受到一定的限制。

```bash
$ git clone https://github.com/juj/emsdk.git
$ cd emsdk
$ ./emsdk install --build=Release sdk-incoming-64bit binaryen-master-64bit
$ ./emsdk activate --build=Release sdk-incoming-64bit binaryen-master-64bit
```

## [](#environment-setup-after-installation-non-windows-7-installs)安装后的环境设置 (非 Win7)

安装或者编译 SDK 之后，安装就已经结束了。不过要在当前命令行终端内开启 Emscripten 编译器环境，请运行

```bash
$ source ./emsdk_env.sh --build=Release
```

这个命令会添加相关的环境变量以及目录入口到 PATH 中，以确保当前终端能直接使用刚装好的编译器工具。

## [](#compile-and-run-a-simple-program)编译并运行一个简单的程序

那么现在我们已经有了一个完整的工具链，可以用来编译一个简单的程序到 WebAssembly。然而，这里还是有几个忠告需要注意：

- 我们必须传递链接标志 `-s WASM=1` 到 `emcc` 上（否则 `emcc` 默认会给出 asm.js）。

<!-- -->

- 如果我们希望 Emscripten 生成 HTML 页面来运行我们的程序，而且这个 HTML 自带 Wasm binary 和 JavaScript 包装好的调用，那么我们可以指定输出的文件名带上 `.html` 后缀。

<!-- -->

- 最后，想要确切的运行这个程序，我们不能简单的直接在浏览器里打开 HTML 文件，因为 `file` 协议是不支持 cross-origin 请求的。我们不得不通过 HTTP 服务来打开这个页面。

下列代码会创建一个 “hello world” 程序，并且编译他。

```bash
$ mkdir hello
$ cd hello
$ cat << EOF > hello.c
#include <stdio.h>
int main(int argc, char ** argv) {
  printf("Hello, world!\n");
}
EOF
$ emcc hello.c -s WASM=1 -o hello.html
```

想要通过 HTTP 服务打开这个页面，我们可以使用 `emrun` 这个 Emscripten SDK 提供的命令行工具：

```bash
$ emrun --no_browser --port 8080 .
```

当 HTTP 服务器启动好了，你可以打开本地的浏览器查看 http://localhost:8080。如果你看到了 “Hello, world!” 出现在 Emscripten 控制台，那么恭喜你！你已经成功的编译到了 WebAssembly！
