---
title: "Windows API 教程（六） 动态链接库"
description: "简介 动态链接库（DLL，全称Dynamic Link Library）进程之间共享使用的函数库。动态链接库提供了一种方法，是进程可以调用不属于其自身可执行代码的函数。函数的可执行代码位于一个DLL中，当调用DLL中的方法时，进程由原本自身的代码执行到DLL中。DLL有助于程序模块化，减少重复..."
date: 2013-08-05T22:06:31+08:00
permalink: "/2013/08/05/windows-api-教程（六）-动态链接库/"
lang: "zh"
categories: ["C/C++", "Windows"]
tags: ["windows api"]
wpId: 1269
---

<h1>简介</h1>

　　动态链接库（DLL，全称Dynamic Link Library）进程之间共享使用的函数库。动态链接库提供了一种方法，是进程可以调用不属于其自身可执行代码的函数。函数的可执行代码位于一个DLL中，当调用DLL中的方法时，进程由原本自身的代码执行到DLL中。DLL有助于程序模块化，减少重复开发。
　　在这之前已经提到的多次的 kernel32.dll ，也即 windows 的核心DLL，我们进行 windows 编程开发中很多函数都是从其中导出。

<h1>编写 DLL</h1>

1) 新建项目

【文件】-&gt;【新建】-&gt;【项目】-&gt;选择【win32 项目】-&gt;【下一步】-&gt;【DLL 空项目】

新建项目的目录要记一下，等会会用到。

2）开始编写 DLL

<h1>dll.h</h1>

```c
#ifdef MYDLL_EXPORTS
	#define MYDLL_API _declspec(dllexport)
#else
	#define MYDLL_API _declspec(dllimport)
#endif

// 声明自定义导出函数
MYDLL_API void helloDLL(void);
```

<h1>dll.c</h1>

```c
#include <windows.h>// for MessageBox
#include "dll.h"	// 引用导出定义

// DLL入口函数
BOOL APIENTRY DllMain(HANDLE hModule, DWORD dwReason, void* lpReserved)
{
	switch(dwReason)
	{
		// 动态链接库映射到某个进程的地址空间
		case DLL_PROCESS_ATTACH:
			/**
			 * 当DLL刚被加载时触发（LoadLibrary），此处专门用来做初始化工作，
			 * 如果初始化失败可以返回 false 这样DLL就不会被继续加载了
			 **/
		break;

		// 应用程序创建新的线程
		case DLL_THREAD_ATTACH:
			
		break;

		// 应用程序某个线程正常终止
		case DLL_THREAD_DETACH:

		break;
		
		// 动态链接库将被卸载
		case DLL_PROCESS_DETACH:
			/**
			 * 当DLL将要被卸载时触发（FreeLibrary）,此处专门用来做清理工作
			 * 如关闭文件，释放内存空间等
			 **/
		break;
	}
	return 1;
}

void helloDLL(void)
{
	MessageBox(NULL, TEXT("Hello DLL~"), TEXT("Title"), MB_OK);
}
```

编写好之后 F7 生成（visual studio 2008以上），到项目的 Debug 目录下找到生成的 DLL 一般是 【项目名.DLL】

<h1>调用 DLL</h1>

再新建一个普通的【空项目】就可以了

```c
#include <stdio.h> 
#include <windows.h> 

// 指向函数的指针类型
typedef void (*fun_pointer)(void);

// main
VOID main(VOID) 
{ 
	HINSTANCE hDLL; 
	BOOL flagGetFun = FALSE; 
	fun_pointer p;

	// 加载 Dll
	hDLL = LoadLibrary(TEXT("DLLTEST.dll")); 

	// 判断是否加载成功
	if (hDLL != NULL) 
	{ 
		printf("模块加载成功n");

		// 获得指定导出函数的地址
		p = (fun_pointer) GetProcAddress(hDLL, "helloDLL"); 

		// 判断是否成功
		if (NULL != p) 
		{
			printf("函数获取成功，准备调用函数n");
			p(); // 成功则调用DLL中的函数
		}else
		{
			printf("函数获取失败！n");
			printf("error: %un", GetLastError()); 
		}
		// 释放DLL 
		if (!FreeLibrary(hDLL))
		{
			printf("DLL释放失败n");
			printf("error: %un", GetLastError()); 
		}		
	}else
	{
		printf("模块加载失败！n");
		printf("error: %un", GetLastError()); 
	}		

	system("pause");
}
```

编写好之后，点击生成，将开始的 DLL 文件拷贝到该项目的 Debug 目录（与exe同一个目录），接着双击执行即可。

<a href="http://www.lellansin.com/wp-content/uploads/2013/08/LoadDLL.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/08/LoadDLL.jpg" alt="调用DLL中的函数" width="672" height="429" class="alignnone size-full wp-image-1273" /></a>

<a href="http://www.lellansin.com/wp-content/uploads/2013/08/TestDLL.zip" target="_blank">源码下载</a>

上一讲：<a target="_blank" title="查看“Windows API教程（五） 线程编程”" href="http://www.lellansin.com/windows-api%e6%95%99%e7%a8%8b%ef%bc%88%e4%ba%94%ef%bc%89-%e7%ba%bf%e7%a8%8b%e7%bc%96%e7%a8%8b.html"> Windows API 教程（五） 线程编程</a>

下一讲：<a target="_blank" href="http://www.lellansin.com/?p=1305"> Windows API 教程（七） hook 监听</a>
