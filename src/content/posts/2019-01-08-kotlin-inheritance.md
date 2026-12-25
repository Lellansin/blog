---
title: "Kotlin 入门教程：继承"
description: "In this chapter, we will learn about inheritance. By definition, we all know that inheritance means accruing some properties of the mother c"
date: 2019-01-08T17:00:00+08:00
permalink: "/2019/01/08/kotlin-inheritance/"
lang: "zh"
categories: ["教程", "Kotlin"]
tags: ["Kotlin", "JVM", "入门教程"]
---

> 本文整理自早期语雀笔记《Kotlin 入门教程》，归档于本博客教程系列。

In this chapter, we will learn about inheritance. By definition, we all know that inheritance means accruing some properties of the mother class into the child class. In Kotlin, the base class is named as “Any”, which is the super class of the ‘any’ default class declared in Kotlin. Like all other OOPS, Kotlin also provides this functionality using one keyword known as **“:”**.

Everything in Kotlin is by default final, hence, we need to use the keyword “open” in front of the class declaration to make it allowable to inherit. Take a look at the following example of inheritance.

[ Live Demo](https://play.kotlinlang.org/)

    import java.util.Arrays

    open class ABC {
       fun think () {
          print("Hey!! i am thiking ")
       }
    }
    class BCD: ABC(){ // inheritence happend using default constructor
    }

    fun main(args: Array<String>) {
       var  a = BCD()
       a.think()
    }

The above piece of code will yield the following output in the browser.

    Hey!! i am thiking

Now, what if we want to override the think() method in the child class. Then, we need to consider the following example where we are creating two classes and override one of its function into the child class.

[ Live Demo](https://play.kotlinlang.org/)

    import java.util.Arrays

    open class ABC {
       open fun think () {
          print("Hey!! i am thinking ")
       }
    }
    class BCD: ABC() { // inheritance happens using default constructor
       override fun think() {
          print("I Am from Child")
       }
    }
    fun main(args: Array<String>) {
       var  a = BCD()
       a.think()
    }

The above piece of code will call the child class inherited method and it will yield the following output in the browser. Like Java, Kotlin too doesn’t allow multiple inheritances.

    I Am from Child

---

**本系列目录**：

- [Kotlin 入门教程：概览](/2019/01/08/kotlin-overview/)
- [Kotlin 入门教程：环境设置](/2019/01/08/kotlin-environment-setup/)
- [Kotlin 入门教程：语言结构](/2019/01/08/kotlin-architecture/)
- [Kotlin 入门教程：基本类型](/2019/01/08/kotlin-basic-types/)
- [Kotlin 入门教程：控制流](/2019/01/08/kotlin-control-flow/)
- [Kotlin 入门教程：Class & Object](/2019/01/08/kotlin-class-and-object/)
- [Kotlin 入门教程：Constructor](/2019/01/08/kotlin-constructors/)
- **Kotlin 入门教程：继承**（当前篇）
