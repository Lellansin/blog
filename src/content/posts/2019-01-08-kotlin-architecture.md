---
title: "Kotlin 入门教程：语言结构"
description: "Kotlin 是一个变成语言的同时也有它自己的语言结构来申请内存以及为端用户产生高质量的输出。以下是 Kotlin 编译器会差异对待的不同场景，当然不论何时 Kotlin 的目标都与其他语言不同，如 Java 和 JavaScript。"
date: 2019-01-08T12:00:00+08:00
permalink: "/2019/01/08/kotlin-architecture/"
lang: "zh"
categories: ["教程", "Kotlin"]
tags: ["Kotlin", "JVM", "入门教程"]
---

> 本文整理自早期语雀笔记《Kotlin 入门教程》，归档于本博客教程系列。

Kotlin 是一个变成语言的同时也有它自己的语言结构来申请内存以及为端用户产生高质量的输出。以下是 Kotlin 编译器会差异对待的不同场景，当然不论何时 Kotlin 的目标都与其他语言不同，如 Java 和 JavaScript。

Kotlin 编译器生成可以在 JVM 上运行的字节码，这与 Java 的 **.class** 完全相同。任何时候这两种字节码都可以互相交互，这也是基于 Java 的 Kotlin 彼此可以互相调用的原因。

![illustration](/images/kotlin-tutorial/arch-1.png)

而当 Kotlin 指定生成目标为 JavaScript 的时候，Kotlin 编译器会将 **.kt** 文件转换为 ES5.1 标准的 JavaScript 代码。Kotlin 编译器有能力生成跨平台兼容的代码（基于 LLVM）。

---

**本系列目录**：

- [Kotlin 入门教程：概览](/2019/01/08/kotlin-overview/)
- [Kotlin 入门教程：环境设置](/2019/01/08/kotlin-environment-setup/)
- **Kotlin 入门教程：语言结构**（当前篇）
- [Kotlin 入门教程：基本类型](/2019/01/08/kotlin-basic-types/)
- [Kotlin 入门教程：控制流](/2019/01/08/kotlin-control-flow/)
- [Kotlin 入门教程：Class & Object](/2019/01/08/kotlin-class-and-object/)
- [Kotlin 入门教程：Constructor](/2019/01/08/kotlin-constructors/)
- [Kotlin 入门教程：继承](/2019/01/08/kotlin-inheritance/)
