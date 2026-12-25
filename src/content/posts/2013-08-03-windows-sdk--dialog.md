---
title: "Windows SDK 教程（一）创建简单的Dialog窗口"
description: "茵蒂克丝 windows 编程入口函数 hello world 的日常 DialogBox 函数创建窗口 Dialog 窗口处理函数 处理窗口关闭消息 处理按钮点击消息 windows 编程入口函数 更多信息可以直接百度 WinMain hello world 的日常 MessageBox 第..."
date: 2013-08-03T12:30:53+08:00
permalink: "/2013/08/03/windows-sdk-教程（一）创建简单的dialog窗口/"
lang: "zh"
categories: ["C/C++", "Windows"]
tags: ["windows sdk"]
wpId: 1229
---

<p style="margin:0 0 0.4rem;font-size:0.9rem;color:var(--text-muted);">📺 Windows SDK 教程 第一讲 创建简单的Dialog窗口（<a href="https://www.bilibili.com/video/BV1ms411f7nF/" target="_blank" rel="noopener noreferrer">在 Bilibili 观看</a>）</p>
<div class="bili-player">
  <iframe src="https://player.bilibili.com/player.html?bvid=BV1ms411f7nF&page=1&high_quality=1&danmaku=0&autoplay=1" allow="autoplay; fullscreen; encrypted-media" allowfullscreen="true" scrolling="no" frameborder="0" loading="lazy"></iframe>
</div>

<h1>茵蒂克丝</h1>

<ul>
<li><a href="#windows 编程入口函数">windows 编程入口函数</a></li>
<li><a href="#hello world 的日常">hello world 的日常</a></li>
<li><a href="#DialogBox 函数创建窗口">DialogBox 函数创建窗口</a></li>
<li><a href="#Dialog 窗口处理函数">Dialog 窗口处理函数</a></li>
<li><a href="#处理窗口关闭消息">处理窗口关闭消息</a></li>
<li><a href="#处理按钮点击消息">处理按钮点击消息</a></li>
</ul>

<h1 id="windows 编程入口函数">windows 编程入口函数</h1>

```c
#include <window.h> // 引用windows编程所需的头文件

int WINAPI WinMain(
	HINSTANCE hInstance, 		// 当前实例的句柄		
	HINSTANCE hPrevInstance,	// 父级示例的句柄
	LPSTR lpCmdLine, 			// 获取CMD传入的命令行参数
	int nCmdShow)				// 窗口显示方式
{
	/* 代码 */
	return 0; // 程序返回
}
```

更多信息可以直接百度 WinMain

<h1 id="hello world 的日常">hello world 的日常</h1>

```c
int WINAPI WinMain( HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nShowCmd )
{
	MessageBox(NULL, TEXT("hello world"), TEXT("标题"), MB_OK);
	return 0;
}
```

MessageBox 第一个参数是父窗口的句柄，这里没有父窗口就写一个NULL<br />
第二和第三个参数分别是 消息盒子（MessageBox） 的内容和标题<br />
第四个参数是选项的类型：如 MB_OK 就只有一个【确定】按钮，如果换成 MB_OKCANCEL 则有【确定】和【取消】两个选项，更多类型请直接百度 MessageBox

<h1 id="DialogBox 函数创建窗口">DialogBox 函数创建窗口</h1>

【资源文件】 -&gt; 【添加】 -&gt; 【新建项】 -&gt; 选择【资源文件（.rc）】接着输入名称按【确定】

接着找到【资源视图】-&gt;其中【右键】-&gt;【添加资源】-&gt; 选中【Dialog】-&gt;单击【新建】

就创建好了，现在可以使用资源编辑器来编辑图形界面了

```c
int DialogBox(
	HINSTANCE hInstance,	// 指向模块的句柄
	LPCTSTRlp Template,		// 指向模板的的字符串指针
	HWND hWndParent,		// 父窗口句柄
	DLGPROC lpDialogFunc	// 窗口过程函数
);
```

```c
#include <windows.h>
#include "resource.h" // 注意引用资源文件的头文件

int WINAPI WinMain( HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nShowCmd )
{
	DialogBox(
		hInstance, 	// 程序实例句柄
		MAKEINTRESOURCE(IDD_MAIN), // 获取窗口模板
		NULL,		// 父进程的ID
		NULL		// 窗口过程处理函数
	);

	return 0;
}
```

<h1 id="Dialog 窗口处理函数">Dialog 窗口处理函数</h1>

```c
#include <windows.h>
#include "resource.h"

BOOL CALLBACK DialogProc(
	HWND hwnd, 		// 当前窗口句柄
	UINT Message, 	// 收到的windows消息ID
	WPARAM wParam,	// 消息参数1
	LPARAM lParam)	// 消息参数2
{

	return 0;
}

int WINAPI WinMain( HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nShowCmd )
{
	DialogBox(
		hInstance, 
		MAKEINTRESOURCE(IDD_MAIN),
		NULL,
		DialogProc
	);

	return 0;
}
```

关于窗口消息的处理函数，主要就分为三个部分，一个是窗口自身的句柄 hwnd （handle for window） 一个是从操作系统接收到的 Message （消息） 还有一部分就是 消息的内容 （wParam 和 lParam）

由于我们的窗口处理过程，没有处理任何消息，所以目前我们的Dialog窗口还不能做任何事情，就连点击关闭都不能，因为没有处理。

<h1 id="处理窗口关闭消息">处理窗口关闭消息</h1>

```c
#include <windows.h>
#include "resource.h"

BOOL CALLBACK DialogProc(HWND hwnd, UINT Message, WPARAM wParam, LPARAM lParam)
{
	// 根据当前windows传入的消息来进行不同程的处理
	switch(Message)
	{
		// CLOSE 关闭消息
		case WM_CLOSE:				
			DestroyWindow(hwnd); // 关闭当前窗口
		break;
	}
	return 0;
}

int WINAPI WinMain( HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nShowCmd )
{
	DialogBox(
		hInstance, 
		MAKEINTRESOURCE(IDD_MAIN),
		NULL,
		DialogProc
	);

	return 0;
}
```

<h1 id="处理按钮点击消息">处理按钮点击消息</h1>

```c
#include <windows.h>
#include "resource.h"

BOOL CALLBACK DialogProc(HWND hwnd, UINT Message, WPARAM wParam, LPARAM lParam)
{
	switch(Message)
	{
		case WM_COMMAND:
			// MessageBox(NULL, TEXT("WM_COMMAND 消息收到！"), TEXT("Title"), MB_OK);
			switch(wParam)
			{
				case IDOK:
					MessageBox(NULL, TEXT("OK按键被按下！"), TEXT("标题"), MB_OK);
				break;
				case IDCANCEL:
					MessageBox(NULL, TEXT("取消被按下！"), TEXT("标题"), MB_OK);
				break;
			}
		break;
			// CLOSE 关闭
		case WM_CLOSE:				
			DestroyWindow(hwnd);
		break;
	}
	return 0;
}

int WINAPI WinMain( HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nShowCmd )
{
	DialogBox(
		hInstance, 
		MAKEINTRESOURCE(IDD_MAIN),
		NULL,
		DialogProc
	);

	return 0;
}
```

<a href="http://www.lellansin.com/tutorials/windows-%E7%BC%96%E7%A8%8B%E4%B9%8B%E8%B7%AF#windows-sdk" target="_blank">文章索引</a>、<a href="http://pan.baidu.com/share/link?shareid=3896970156&amp;uk=941304789" target="_blank">百度网盘</a><br />
下一讲：<a href="/2013/08/09/windows-sdk-教程（二）简单的计算器/">Windows SDK 教程（二）简单的计算器</a>
