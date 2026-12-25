---
title: "CMake 基础教程：4. 添加系统自检"
description: "接下来让我们考虑在我们的项目中添加一些代码，这些代码取决于目标平台可能没有的功能。"
date: 2018-11-06T13:30:00+08:00
permalink: "/2018/11/06/cmake-introspection/"
lang: "zh"
categories: ["教程", "C/C++"]
tags: ["CMake", "C++", "构建工具"]
---

> 本文整理自早期语雀笔记（译自 [CMake Official Tutorial](https://cmake.org/cmake-tutorial/)），归档于本博客教程系列。

接下来让我们考虑在我们的项目中添加一些代码，这些代码取决于目标平台可能没有的功能。

在这个例子中，我们将添加一些代码，取决于目标平台是否具有 log (以 e 为底的对数值) 和 exp (e的次幂函数, 即以 e 为底的 x 次方值) 函数。当然，几乎每个平台都有这些功能，但本教程假定它们不太常用。如果平台有某函数，那么我们将在项目中使用它来。我们首先使用根目录 CMakeLists.txt 文件中的 CheckFunctionExists.cmake 这个宏来测试这些函数的可用性，如下所示：

```cmake
# 这个系统是否提供 exp 和 log 函数？
include (CheckFunctionExists)
check_function_exists (log HAVE_LOG)
check_function_exists (exp HAVE_EXP)
```

接下来，我们修改 TutorialConfig.h.in 的定义将这些检查的判断关联到项目中：

```cmake
// 该平台是否提供 exp 和 log 函数？
#cmakedefine HAVE_LOG
#cmakedefine HAVE_EXP
```

在使用 TutorialConfig.h 的 configure_file 命令之前完成 log 和 exp 的测试是很重要的。configure_file 命令立即使用CMake中的当前设置来配置文件。最后，在 mysqrt 函数中，我们可以使用以下代码提供基于log和exp的备用实现：

```cmake
// 如果我们同时有内置的 log 和 exp，则使用它们
#if defined (HAVE_LOG) && defined (HAVE_EXP)
  result = exp(log(x)*0.5);
#else // 此外使用一个替代的办法
  . . .
```

## [](#当前代码)当前代码

Github [Example 地址](https://github.com/Lellansin/cmake-tutorial-cn/tree/master/example/4.%20Adding%20System%20Introspection)

---

**本系列目录**：

- [CMake 基础教程：1. 一个简单的开始](/2018/11/06/cmake-quick-start/)
- [CMake 基础教程：2. 添加一个库](/2018/11/06/cmake-add-lib/)
- [CMake 基础教程：3. 安装和测试](/2018/11/06/cmake-install-test/)
- **CMake 基础教程：4. 添加系统自检**（当前篇）
- [CMake 基础教程：5. 添加生成文件和生成器](/2018/11/06/cmake-generator/)
- [CMake 基础教程：6. 构建安装程序](/2018/11/06/cmake-installer/)
- [CMake 基础教程：7. 仪表盘支持](/2018/11/06/cmake-dashboard/)
