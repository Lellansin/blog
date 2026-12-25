---
title: "Unix Makefile 教程：例子"
description: "这是用于编译 hello 程序的 Makefile 的一个完整例子。该程序由三个文件 main.cpp、factorial.cpp 和 hello.cpp 组成。"
date: 2018-11-06T19:00:00+08:00
permalink: "/2018/11/06/makefile-example/"
lang: "zh"
categories: ["教程", "C/C++"]
tags: ["Makefile", "Linux", "构建工具"]
---

> 本文整理自早期语雀笔记（译自 Tutorials Point《Unix Makefile Tutorial》），归档于本博客教程系列。

这是用于编译 hello 程序的 Makefile 的一个完整例子。该程序由三个文件 main.cpp、factorial.cpp 和 hello.cpp 组成。

```makefile
# 定义需要的宏
OBJS =  main.o factorial.o hello.o
CFLAG = -Wall -g
CC = gcc
INCLUDE =
LIBS = -lm

hello:${OBJ}
${CC} ${CFLAGS} ${INCLUDES} -o $@ ${OBJS} ${LIBS}

clean:
-rm -f .o core .core

.cpp.o:
${CC} ${CFLAGS} ${INCLUDES} -c $<
```

现在，你可以使用make来构建的你的程序 hello 。如果运行make clean则会删除当前目录中所有的 .o 文件和 .core 文件。

---

**本系列目录**：

- [Unix Makefile 教程：简介](/2018/11/06/makefile-intro/)
- [Unix Makefile 教程：快速开始](/2018/11/06/makefile-quickly-start/)
- [Unix Makefile 教程：宏](/2018/11/06/makefile-macros/)
- [Unix Makefile 教程：依赖关系](/2018/11/06/makefile-dependencies/)
- [Unix Makefile 教程：规则](/2018/11/06/makefile-rules/)
- [Unix Makefile 教程：自定义后缀规则](/2018/11/06/makefile-suffix-rules/)
- [Unix Makefile 教程：指令](/2018/11/06/makefile-directives/)
- [Unix Makefile 教程：重新编译](/2018/11/06/makefile-recompilation/)
- [Unix Makefile 教程：其他特性](/2018/11/06/makefile-other-features/)
- **Unix Makefile 教程：例子**（当前篇）
