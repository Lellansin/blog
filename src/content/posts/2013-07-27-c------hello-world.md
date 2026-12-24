---
title: "C语言基础教程 第一讲 变种 hello world"
description: "茵蒂克丝 hello world 的日常 printf 函数简介 define 宏定义字符串替换 宏定义编写中文C程序 typedef 定义中文类型 常规的 hello world 新建项目 【文件】-> 【新建】 -> 【项目】 -> 【空项目】 -> 输入【项目名称】 -> 选择一个专门放..."
date: 2013-07-27T16:05:29+08:00
permalink: "/2013/07/27/c语言基础教程-第一讲-变种-hello-world/"
lang: "zh"
categories: ["C/C++"]
tags: ["C语言基础教程"]
wpId: 1203
---

<h1>茵蒂克丝</h1>

<ol>
<li><a href="#1">hello world 的日常</a></li>
<li><a href="#2">printf 函数简介</a></li>
<li><a href="#3">#define 宏定义字符串替换</a></li>
<li><a href="#4">宏定义编写中文C程序</a></li>
<li><a href="#5">typedef 定义中文类型</a></li>
</ol>

<h1 id="1">常规的 hello world</h1>

<h2>新建项目</h2>
【文件】-&gt; 【新建】 -&gt; 【项目】 -&gt; 【空项目】 -&gt; 输入【项目名称】 -&gt; 选择一个专门放代码的【文件夹】 -&gt; 【确定】<br />
按照上述步骤建好了一个空项目之后, 整个项目内应该是空荡荡的, 什么都没有. 这个时候我们找到【解决方案资源管理器】接着：

<h2>添加文件</h2>
【源文件】-&gt; 【添加】 -&gt; 【新建项】 -&gt; 选择【C++文件】 -&gt; 输入【名称】 -&gt; 【确定】<br />
需要注意的是, 生成C语言的 .c 文件需要输入的【名称】以 .c 结尾 如 hello.c

<h2>输入代码</h2>

```c
#include <stdio.h>	// 引用 stdio 函数库 prnitf出处
#include <stdlib.h> // 引用 _sleep休眠函数出处

// 主函数 程序入口
int main()
{
	// 在屏幕上打印 hello world
	printf("hello world");
	// 程序休眠5秒
	_sleep(5000);
	// 函数结束, 返回0
	return 0;
}
```

<h1 id="2">printf 函数简介</h1>
   
出处:	 <br />
作用:	基本输出函数, 将文字输出到屏幕上

函数原型:<br />
int printf(const char *str, ... );

将str所指向的字符串输出到屏幕上

<h2>占位符</h2>

所要输出的字符串中间可能有不确定的地方, 这个时候就需要用到占位符.占位符的意思是: 不知道要输出什么，具体要看后面的参数，只是这里先占个位置.<br />
不过由于变量的类型不同，不知道要占多大的位置,所以占位符号要能表明其参数的类型.

常见占位符：

```c
%d  十进制整数
%c  单个字符
%s  字符串
%f  小数
```

使用示例:

```c
#include <stdio.h>	// for printf
#include <stdlib.h> // for _sleep

int main()
{
	printf("整数	: %d n", 233);
	printf("单个字符: %c n", 'A');
	printf("字符串	: %s n", "hello");
	printf("小数	: %f n", 3.14);

	_sleep(5000);	// 程序休眠5秒
	return 0;
}
```

PS: n 为【换行】的【转义字符】

<h1 id="3">#define 宏定义字符串替换</h1>

<font color="violet">#define</font> 学名宏定义。类似这种以 <font color="violet">'#'</font> 井号开头的命令均为预处理指令。预处理的意思就是在编译之前预先处理。而单词 <font color="violet">define</font> 意思是【定义】，其作用就是定义一个【字符串替换】，用来代表名称学名叫做【宏】

使用方法:

```c
#define 【宏名】 【替换字符串内容】
```

例如 

```c
#include <stdio.h>	// for printf
#include <stdlib.h> // for _sleep

// 定义了一个【宏】, 名称为 【PI】 其替换内容为 【3.14】
#define PI 3.14 	

int main()
{
	printf("PI 的值为	: %f n", PI); // 相当于使用 3.14
	// 圆面积公式 π 乘以 r的平方 
	printf("半径为2的圆面积为 : %f n", PI * 2 * 2); 
	_sleep(5000);
	return 0;
}
```

注意带小数的参数，对应 printf 占位符为 %f

<h1 id="4">宏定义编写中文C程序</h1>

```c
#include <stdio.h> 	// 引用 printf 输出
#include <stdlib.h> // 引用 休眠函数

#define 主函数 main
#define 返回 return 
#define 打印 printf
#define 休眠 _sleep

整数 主函数()
{
	打印("你好, 世界!!");
	休眠(5000);
	返回 0;
}
```

<a href="http://www.lellansin.com/wp-content/uploads/2013/07/biaodian.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/07/biaodian.jpg" alt="中英文标点切换" width="236" height="76" class="alignnone size-full wp-image-1284" /></a><br />
请注意设置英文标点符号, 程序中不要出现中文标点符号<br />
如:

```c
休眠（5000）；
```

是不行的, 请使用英文标点

```c
休眠(5000);
```

主流的输入法都有设置【默认标点】的，各位可以自行设置，中英文之间可以使用【shift】键快捷切换。<br />
注意，请使用visual studio 2008 以上版本

<h1 id="5">typedef 定义中文类型</h1>
   
  属性  关键字<br />
  type 【类型】<br />
def<font color="grey">ine</font> 【定义】

<font color="blue">typedef</font> 的意思就是【类型定义】

作用是定义某个类型的同义类型

例如：

```c
typedef float money;
```

这样就定义了一个【float】类型的同义类型【money】类型该【money】类型本质上还是【float】类型，只不过名字换了一个

```c
#include <stdio.h> // 引用printf
#include <stdlib.h> // 引用 休眠函数

#define 主函数 main
#define 返回 return 
#define 打印 printf
#define 休眠 _sleep

/* 定义中文类型 */
typedef int 整数;

整数 主函数()
{
	整数 i = 233;
	打印("你好, 世界  %d!!", i);
	休眠(5000);
	返回 0;
}
```
