---
title: "Kotlin 入门教程：基本类型"
description: "Kotlin 入门教程：系统介绍数字类型（位宽与显式转换）、字符、布尔值、数组与字符串等基础数据类型。"
date: 2019-01-08T13:00:00+08:00
permalink: "/2019/01/08/kotlin-basic-types/"
lang: "zh"
categories: ["教程", "Kotlin"]
tags: ["Kotlin", "JVM", "入门教程"]
---

> 本文整理自早期语雀笔记《Kotlin 入门教程》，归档于本博客教程系列。

本章我们会学习 Kotlin 语言中可用的基础数据类型。

## 数字

Kotlin 中的数据类型标识与 Java 中十分相似，不过，Kotlin不允许不同数据类型之间的隐式转换。以下表格列举了不同数字类型的字节大小。

在随后的例子中，我们可以看到 Kotlin 如何输出不同的数据类型。请输入以下代码来运行看看：

[ Live Demo](https://pl.kotl.in/Hyo6NqZf4)

```kotlin
fun main(args: Array<String>) {
   val a: Int = 10000
   val d: Double = 100.00
   val f: Float = 100.00f
   val l: Long = 1000000004
   val s: Short = 10
   val b: Byte = 1
   
   println("Your Int Value is "+a);
   println("Your Double  Value is "+d);
   println("Your Float Value is "+f);
   println("Your Long Value is "+l);
   println("Your Short Value is "+s);
   println("Your Byte Value is "+b);
}
```

输出：

```bash
Your Int Value is 10000
Your Double  Value is 100.0
Your Float Value is 100.0
Your Long Value is 1000000004
Your Short Value is 10
Your Byte Value is 1
```

## 字符

Kotlin 使用 `char` 类型来表示字符。字符通过**单引号**如 `'c'` 的方式来定义，字符串通过双引号如 `"hello"` 的方式定义。此外 Kotlin 的变量有两种方式可以声明 - 一种是使用 `var` 关键字另外一种是使用 `val` 。

[Live Demo](https://pl.kotl.in/r16455ZGN)

```kotlin
fun main(args: Array<String>) {
   val letterA: Char       // 声明一个字符变量
   letterA = 'A'           // 之后再赋值
   val letterB: Char = 'B' // 声明的同时赋值
   var greeting: String = "hello" // 声明并定义一个字符串变量
   var name = "Alan"       // 未指定变量类型直接定义字符串
   println("$greeting, $name. $letterA $letterB!")
}
```

输出：

```bash
hello, Alan. A B!
```

## Boolean

Boolean 类型跟其他编程语言一样非常简单。其中只有两个值 – `true` 或者 `false` 。例子如下

[Live Demo](https://pl.kotl.in/SJXdc9WMV)

```kotlin
fun main(args: Array<String>) {
   val letter: Boolean   // defining a variable 
   letter = true         // Assinging a value to it 
   println("Your character value is "+"$letter")
}
```

输出

```bash
Your character value is true
```

## 字符串

字符串是字符数组。类似 Java，他们天生就是不可变的。在 Kotlin 中我们有两种可用的字符串 - 一种是原始字符串；另一种是转义字符串。下例中我们会使用这两种字符串：

[Live Demo](https://pl.kotl.in/H1oUJjbMV)

```kotlin
fun main(args: Array<String>) {
   var rawString : String  = "I am Raw String!"
   val escapedString : String  = "I am escaped String!\n"
   
   println("Hello!" + escapedString)
   println("Hey!!" + rawString)   
}
```

上例中的转移字符串会在第一行输出之后多加一个额外的换行。完整输出如下：

```bash
Hello!I am escaped String!

Hey!!I am Raw String!
```

## 数组

数组是同类型数据的集合。像 java 一样，Kotlin 支持不同数据类型的数组。下例中我们使用整型数组：

[Live Demo](https://pl.kotl.in/rk2CljbfE)

```kotlin
fun main(args: Array<String>) {
   val numbers: IntArray = intArrayOf(1, 2, 3, 4, 5)
   println("Hey!! I am array Example"+numbers[2])
}
```

The above piece of code yields the following output. The indexing of the array is similar to other programming languages. Here, we are searching for a second index, whose value is “3”.

```bash
Hey!! I am array Example3
```

## Collections

Collection is a very important part of the data structure, which makes the software development easy for engineers. Kotlin has two types of collection - one is immutable collection (which means lists, maps and sets that cannot be editable) and another is mutable collection (this type of collection is editable). It is very important to keep in mind the type of collection used in your application, as Kotlin system does not represent any specific difference in them.

[Live Demo](https://play.kotlinlang.org/)

    fun main(args: Array<String>) {
       val numbers: MutableList<Int> = mutableListOf(1, 2, 3) //mutable List
       val readOnlyView: List<Int> = numbers                  // immutable list
       println("my mutable list--"+numbers)        // prints "[1, 2, 3]"
       numbers.add(4)
       println("my mutable list after addition --"+numbers)        // prints "[1, 2, 3, 4]"
       println(readOnlyView)
       readOnlyView.clear()    // ⇒ does not compile
    // gives error
    }

The above piece of code will yield the following output in the browser. It gives an error when we try to clear the mutable list of collection.

    main.kt:9:18: error: unresolved reference: clear
       readOnlyView.clear()    // -> does not compile
                     ^

In collection, Kotlin provides some useful methods such as first(), last(), filter(), etc. All these methods are self-descriptive and easy to implement. Moreover, Kotlin follows the same structure such as Java while implementing collection. You are free to implement any collection of your choice such as Map and Set.

In the following example, we have implemented Map and Set using different built-in methods.

[Live Demo](https://play.kotlinlang.org/)

    fun main(args: Array<String>) {
       val items = listOf(1, 2, 3, 4)
       println("First Element of our list----"+items.first())
       println("Last Element of our list----"+items.last())
       println("Even Numbers of our List----"+items.
          filter { it % 2 = = 0 })   // returns [2, 4]

       val readWriteMap = hashMapOf("foo" to 1, "bar" to 2)
       println(readWriteMap["foo"])  // prints "1"

       val strings = hashSetOf("a", "b", "c", "c")
       println("My Set Values are"+strings)
    }

The above piece of code yields the following output in the browser.

    First Element of our list----1
    Last Element of our list----4
    Even Numbers of our List----[2, 4]
    1
    My Set Values are[a, b, c]

## Ranges

Ranges is another unique characteristic of Kotlin. Like Haskell, it provides an operator that helps you iterate through a range. Internally, it is implemented using rangeTo() and its operator form is (..).

In the following example, we will see how Kotlin interprets this range operator.

[Live Demo](https://play.kotlinlang.org/)

    fun main(args: Array<String>) {
       val i:Int  = 2
       for (j in 1..4)
       print(j) // prints "1234"

       if (i in 1..10) { // equivalent of 1 < = i && i < = 10
          println("we found your number --"+i)
       }
    }

The above piece of code yields the following output in the browser.

    1234we found your number --2

---

**本系列目录**：

- [Kotlin 入门教程：概览](/2019/01/08/kotlin-overview/)
- [Kotlin 入门教程：环境设置](/2019/01/08/kotlin-environment-setup/)
- [Kotlin 入门教程：语言结构](/2019/01/08/kotlin-architecture/)
- **Kotlin 入门教程：基本类型**（当前篇）
- [Kotlin 入门教程：控制流](/2019/01/08/kotlin-control-flow/)
- [Kotlin 入门教程：Class & Object](/2019/01/08/kotlin-class-and-object/)
- [Kotlin 入门教程：Constructor](/2019/01/08/kotlin-constructors/)
- [Kotlin 入门教程：继承](/2019/01/08/kotlin-inheritance/)
