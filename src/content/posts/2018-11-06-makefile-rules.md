---
title: "Unix Makefile 教程：规则"
description: "Unix Makefile 教程：详解目标（target）、依赖（prerequisites）与执行命令（recipe）规则的基本语法与工作原理。"
date: 2018-11-06T14:00:00+08:00
permalink: "/2018/11/06/makefile-rules/"
lang: "zh"
categories: ["教程", "C/C++"]
tags: ["Makefile", "Linux", "构建工具"]
---

> 本文整理自早期语雀笔记（译自 Tutorials Point《Unix Makefile Tutorial》），归档于本博客教程系列。

Makefile 目标规则的一般语法形式 -

```makefile
target [target...] : [dependent ....]
    [ command ...]
```

括号内的参数是可选的，省略号表示一个或多个。注意每个命令前面的标签是必需的。

下面给出一个简单的例子，您可以定义一个规则，使得 `make` 可以通过其他三个文件来达成目标 hello。

```makefile
hello: main.o factorial.o hello.o
    $(CC) main.o factorial.o hello.o -o hello
```

**注 - **在这个例子中，你必须给出其他的规则来达成 main.o、factorial.o、hello.o 这三个目标。

依赖项比目标更新，则`make`执行一次一个命令（在宏替换之后）。如果任何依赖已经被创建，那么首先发生，所以你有一个递归根据当前目标，寻找目标的依赖以及递归查找依赖的依赖。

如果任何命令返回失败状态，则 `make`过程终止。这也是为什么你需要常备这种规则 -

```makefile
clean:
    -rm *.o *~ core paper
```

`make` 忽略以短划线开头的命令返回状态。Em，我想你可以把`-`当做是 Makefile 的行注释。

`make` 会输出宏替换之后的命令，来向你展示正在执行的情况。有时你可能想关闭它。例如 -

```makefile
install:
    @echo You must be root to install
```

在 Makefiles 中有些约定俗成的目标，每次碰到 Makefile 你都可以先查看一下其中有没有。这些约定的目标分别是：all（直接 make 调用的入口目标），install 和 clean。

- **make all** - (或者直接运行 make) 期望是：编译所有内容，以便在安装应用程序之前进行本地测试。
- **make install** - 这个目标通常期望为在适当的地方安装应用程序。但要注意事物安装在适合您系统的地方。
- **make clean **- 清理应用程序，摆脱可执行文件，任何临时文件，目标文件等。

## Makefile 隐藏规则

这个命令应该可以在所有情况下使用，适用于我们从源文件 x.cpp 中构建可执行文件 x 作为输出，所以可以说是一个隐含的规则 -

```makefile
.cpp:
    $(CC) $(CFLAGS) $@.cpp $(LDFLAGS) -o $@
```

这个隐藏规则说明如何通过 x.c 生成 x - 对 x.c 运行 cc 并调用输出 x。该规则是隐含的，因为没有提到特定的目标。它可以用于所有情况。

另一个常见的隐含规则是用 .cpp（源文件）构建 .o（对象）文件。

```makefile
.cpp.o:
        $(CC) $(CFLAGS) -c $<

或者 -

.cpp.o:
        $(CC) $(CFLAGS) -c $*.cpp
```

---

**本系列目录**：

- [Unix Makefile 教程：简介](/2018/11/06/makefile-intro/)
- [Unix Makefile 教程：快速开始](/2018/11/06/makefile-quickly-start/)
- [Unix Makefile 教程：宏](/2018/11/06/makefile-macros/)
- [Unix Makefile 教程：依赖关系](/2018/11/06/makefile-dependencies/)
- **Unix Makefile 教程：规则**（当前篇）
- [Unix Makefile 教程：自定义后缀规则](/2018/11/06/makefile-suffix-rules/)
- [Unix Makefile 教程：指令](/2018/11/06/makefile-directives/)
- [Unix Makefile 教程：重新编译](/2018/11/06/makefile-recompilation/)
- [Unix Makefile 教程：其他特性](/2018/11/06/makefile-other-features/)
- [Unix Makefile 教程：例子](/2018/11/06/makefile-example/)
