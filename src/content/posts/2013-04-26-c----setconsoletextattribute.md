---
title: "C语言 设置控制台字体颜色 SetConsoleTextAttribute"
description: "hConsoleOutput [输入参数] 控制台屏幕的输出流的句柄(handle to console screen buffer)。这个文件流的句柄必须有写入(GENERIC READ)的权限。更多的信息，请查看MSDN上的 Console Buffer Security and Acce..."
date: 2013-04-26T13:34:43+08:00
permalink: "/2013/04/26/c语言-设置控制台字体颜色-setconsoletextattribute/"
lang: "zh"
categories: ["C/C++", "Windows"]
tags: ["windows api", "windows 编程"]
wpId: 720
---

```c
BOOL WINAPI SetConsoleTextAttribute(
  _In_  HANDLE hConsoleOutput,	// 控制台输出流句柄
  _In_  WORD wAttributes		// 设置属性
);
```

<h2><font color="blue">hConsoleOutput</font> <font color="grey">[输入参数]</font></h2>

控制台屏幕的输出流的句柄(handle to console screen buffer)。这个文件流的句柄必须有写入(GENERIC_READ)的权限。更多的信息，请查看MSDN上的<a href="http://msdn.microsoft.com/en-us/library/windows/desktop/ms682062(v=vs.85).aspx" rel="nofollow" target="_blank">Console Buffer Security and Access Rights</a>。

<h2><font color="blue">wAttributes</font> <font color="grey">[输入参数]</font></h2>

具体常见设置属性如下：

<table>
<tr>
	<th>属性</th>
	<th>意义</th>
</tr>
<tr>
	<td><font color="purple">FOREGROUND_BLUE</font></td>
	<td>前景色包含 蓝色</td>
</tr>
<tr>
	<td><font color="purple">FOREGROUND_GREEN</font></td>
	<td>前景色包含 绿色</td>
</tr>
<tr>
	<td><font color="purple">FOREGROUND_RED</font></td>
	<td>前景色包含 红色</td>
</tr>
<tr>
	<td><font color="purple">FOREGROUND_INTENSITY</font></td>
	<td>前景色加强</td>
</tr>
<tr>
	<td><font color="purple">BACKGROUND_BLUE</font></td>
	<td>背景色包含 蓝色</td>
</tr>
<tr>
	<td><font color="purple">BACKGROUND_GREEN</font></td>
	<td>背景色包含 绿色</td>
</tr>
<tr>
	<td><font color="purple">BACKGROUND_RED</font></td>
	<td>背景色包含 红色</td>
</tr>
<tr>
	<td><font color="purple">BACKGROUND_INTENSITY</font></td>
	<td>背景色加强</td>
</tr>
<tr>
	<td><font color="purple">COMMON_LVB_GRID_HORIZONTAL</font></td>
	<td>顶部水平网格</td>
</tr>
<tr>
	<td><font color="purple">COMMON_LVB_GRID_LVERTICAL</font></td>
	<td>左竖直网格</td>
</tr>
<tr>
	<td><font color="purple">COMMON_LVB_GRID_RVERTICAL</font></td>
	<td>右竖直网格</td>
</tr>
<tr>
	<td><font color="purple">COMMON_LVB_UNDERSCORE</font></td>
	<td>下划线</td>
</tr>
</table>

<h1>代码测试</h1>

```c
#include <windows.h>  
#include <stdio.h>
#include <stdlib.h>
  
int main()  
{  
	HANDLE hOut;  

	//  获取输出流的句柄
	hOut = GetStdHandle(STD_OUTPUT_HANDLE);    

	printf("普通颜色看看n");

	SetConsoleTextAttribute(hOut,  
	                        FOREGROUND_GREEN |		// 前景色_绿色
							FOREGROUND_INTENSITY ); // 前景色_加强
	printf("设置了浅绿色.n");  
	printf("并且完了之后就一直是浅绿色n");

	SetConsoleTextAttribute(hOut,  
	                        FOREGROUND_BLUE |		// 前景色_蓝色
							FOREGROUND_INTENSITY |	// 前景色_加强
							COMMON_LVB_UNDERSCORE);	// 添加下划线
	printf("文字蓝色，再加个下划线.n");    

	SetConsoleTextAttribute(hOut,  
	                        FOREGROUND_RED |		// 前景色_红色
							FOREGROUND_INTENSITY |	// 前景色_加强
							BACKGROUND_BLUE );		// 背景色_蓝色
	printf("设置文字红色，背景蓝色n");  

	SetConsoleTextAttribute(hOut,  
	                        FOREGROUND_RED |			// 前景色_红色
							FOREGROUND_INTENSITY |		// 前景色_加强
							COMMON_LVB_GRID_LVERTICAL );// 网格_左_竖
	printf("                      加 左 网格n");  

	SetConsoleTextAttribute(hOut,  
	                        FOREGROUND_RED |			// 前景色_红色
							FOREGROUND_INTENSITY |		// 前景色_加强
							COMMON_LVB_GRID_RVERTICAL );// 网格_右_竖  
	printf("                      加 右 网格n");    

	SetConsoleTextAttribute(hOut,  
	                        FOREGROUND_RED |	// 前景色_红色
							FOREGROUND_GREEN |	// 前景色_绿色
							FOREGROUND_BLUE );  // 前景色_蓝色
	printf("改回白色n");  

	system("pause");
	return 0;  
}
```

<a href="http://www.lellansin.com/wp-content/uploads/2013/04/set-console-color.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/04/set-console-color.jpg" alt="" title="set-console-color" width="277" height="167" class="alignnone size-full wp-image-722" /></a>

具体配色，请参见下图：

<a href="http://www.lellansin.com/wp-content/uploads/2013/04/color-config.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/04/color-config.jpg" alt="" title="color-config" width="301" height="284" class="alignnone size-full wp-image-723" /></a>

例如紫色可以用 蓝色+红色 配出来：

```c
#include <windows.h>  
#include <stdio.h>	// for printf
#include <stdlib.h>	// for system
  
int main()  
{  
	HANDLE hOut;  

	//  获取输出流的句柄
	hOut = GetStdHandle(STD_OUTPUT_HANDLE);    

	SetConsoleTextAttribute(hOut,  
	                        FOREGROUND_RED |  // 前景色_红色
							FOREGROUND_BLUE | // 前景色_蓝色
							FOREGROUND_INTENSITY);// 加强
	printf(" 红 + 蓝 = 紫色 ^_^n");  

	system("pause");
	return 0;  
}  
```

<a href="http://www.lellansin.com/wp-content/uploads/2013/04/purple.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/04/purple.jpg" alt="" title="purple" width="175" height="48" class="alignnone size-full wp-image-724" /></a>

再要配其他颜色的话，就要去查一些配色表了
