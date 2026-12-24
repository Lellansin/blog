---
title: "Windows GDI 教程（六） DC与加载位图"
description: "BeginPaint 与 GetDC CreatCompatibleDC 加载BMP位图实例 为什么要用 HBitMap 去 LoadImage，而不是直接用 DC 去 Load？ 为什么要用 LoadImage 到 HBitMap，然后让 mdc 去 select，然后再让 mdc 复制到..."
date: 2014-07-31T15:33:19+08:00
permalink: "/2014/07/31/windows-gdi-教程（六）-dc与加载位图/"
lang: "zh"
categories: ["C/C++", "Windows"]
tags: ["windows gdi"]
wpId: 1884
---

<ul>
<li><a href="http://www.lellansin.com/windows-gdi-教程（六）-dc与加载位图.html#1">BeginPaint 与 GetDC</a></li>
<li><a href="http://www.lellansin.com/windows-gdi-教程（六）-dc与加载位图.html#2">CreatCompatibleDC</a></li>
<li><a href="http://www.lellansin.com/windows-gdi-教程（六）-dc与加载位图.html#3">加载BMP位图实例</a></li>
<li><a href="http://www.lellansin.com/windows-gdi-教程（六）-dc与加载位图.html#4">为什么要用 HBitMap 去 LoadImage，而不是直接用 DC 去 Load？</a></li>
<li><a href="http://www.lellansin.com/windows-gdi-教程（六）-dc与加载位图.html#5">为什么要用 LoadImage 到 HBitMap，然后让 mdc 去 select，然后再让 mdc 复制到 hdc？</a></li>
<li><a href="http://www.lellansin.com/windows-gdi-教程（六）-dc与加载位图.html#6">为什么不直接让 hdc 直接去 select 图片的 HBitMap？</a></li>
<li><a href="http://www.lellansin.com/windows-gdi-教程（六）-dc与加载位图.html#7">修改图片之后再显现的实例</a></li>
</ul>

为了能够理清楚一些常见的 DC ，这里请让博主在介绍一下几种 DC 的获得方式：

<ul>
<li><font color="blue">BeginPaint</font> 通过窗口 (<strong>hwnd</strong>) 获得</li>
<li><font color="blue">GetDC</font> 通过窗口 (<strong>hwnd</strong>) 获得</li>
<li><font color="blue">CreatCompatibleDC</font> 通过 <strong>hdc</strong> 获得</li>
</ul>

关于这三种情况获得的 DC，需要注意的是：从窗口上获得到的DC在释放资源的时候需要调用 <font color="blue">ReleaseDC</font> （释放引用，这样其他地方还可以接着用），而通过 <font color="blue">CreatCompatibleDC</font> 创建的 DC 我们通常称之为 <strong>Memory DC</strong> （博主管这叫“缓存DC”），当你不需要它的时候，需要通过 <font color="blue">DeleteDC</font> 来释放资源（因为这个DC是你单独申请的，如果你不用了，其他也不会有地方用它，只能直接 <font color="blue">Delete</font>）。

<h1 id="1">BeginPaint 与 GetDC</h1>

同样是通过窗口获得其客户端区域（Client area）的可绘制DC，<font color="blue">BeginPaint</font> 函数是先使窗口有效再重画，而 <font color="blue">GetDC</font> 没有这样，使用 <font color="blue">GetDC</font> 时由于窗口始终处于无效状态，不断会产生<font color="violet">WM_PAINT</font>消息。

<font color="blue">BeginPaint</font> 的表现是，收到 <font color="violet">WM_PAINT</font> 时绘制。所以正常情况下，如果没有手动触发 <font color="violet">WM_PAINT</font> 那么打开窗口则只绘制一次。

<font color="blue">GetDC</font> 的表现是，不断收到 <font color="violet">WM_PAINT</font> 消息，绘图区域(DC)不停地刷新。如果绘制过程比较慢的

<h1 id="2">CreatCompatibleDC</h1>

<font color="blue">CreatCompatibleDC</font> 函数的书面描述是，用来创建一个与指定设备兼容的内存设备上下文环境（DC）。

这个书面描述感觉有点不好理解，这里博主说一下自己的看法：

关于这个 <font color="blue">CreatCompatibleDC</font> 函数首先要了解这其中的单词：Creat、Compatible、DC。其中 Create 是“创建”、Compatible 是兼容的、DC 是博主说的“可画图的内存对象”。那么创建和 DC 都很好理解。这里我们重点要理解这个“兼容的”这个单词。

3个意思：
<ol>
<li><strong>该DC的类型与兼容目标相同。</strong>虽然博主一再强调关于DC只需要把它当做<font color="green">“可以用来画图的内存就好了”</font>，但是“橘生淮南则为橘，生于淮北则为枳”，从不同的设备中创建出来的DC，互相之间也是有差别的，由此产生的DC的类型包括：显示器、打印机、存储器和数据的索引。</li>
<li><strong>该DC不需要指定区域、大小。</strong>感觉这一条有点凑数的感觉<font color="grey">（博主：别打我！）</font></li>
<li><strong>该DC与兼容的对象可以方便交流数据。</strong>该功能在GDI内部实现。比如使用 <font color="blue">BitBlt</font> 函数可以将兼容 DC 上的位图写入到目标 DC中。</li>
</ol>

<h1 id="3">加载BMP位图实例</h1>

BMP 是 Bitmap 的简写，中文常常称之为 “位图”。

```c
#define WINDOW_WIDTH 400
#define WINDOW_HEIGHT 300

void Paint(HWND hwnd)
{
	PAINTSTRUCT ps;
	HDC hdc;
	HDC	mdc;
	HBITMAP hbmp; // 位图绘制对象句柄

	hdc = BeginPaint(hwnd, &ps); 

	// 创建缓存DC (当前窗口DC的兼容DC)
	mdc = CreateCompatibleDC(hdc);

	// 加载 "E:\bg.bmp" 到位图绘制对象 hbmp 中
	hbmp = (HBITMAP)LoadImage(
		NULL,			// 模块实例句柄(要加载的图片在其他DLL中时)
		"E:\bg.bmp",	// 位图路径
		IMAGE_BITMAP,	// 位图类型
		WINDOW_WIDTH,	// 指定图片宽
		WINDOW_HEIGHT,	// 指定图片高
		LR_LOADFROMFILE	// 从路径处加载图片
		);

	// 缓存DC选择位图绘制对象（可以理解为将图片存到mdc中）
	SelectObject(mdc, hbmp);

	// 将缓存DC中的位图复制到窗口DC上
	BitBlt(
		hdc,			// 目的DC
		0,0,			// 目的DC的 x,y 坐标
		WINDOW_WIDTH,	// 要粘贴的图片宽
		WINDOW_HEIGHT,	// 要粘贴的图片高
		mdc,			// 缓存DC
		0,0,			// 缓存DC的 x,y 坐标
		SRCCOPY 		// 粘贴方式
		);

	DeleteObject(hbmp);
	DeleteDC(mdc);
	EndPaint(hwnd, &ps);
}
```

效果图：
<a href="http://www.lellansin.com/wp-content/uploads/2014/07/加载BMP图片.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2014/07/加载BMP图片.jpg" alt="加载BMP图片" width="400" height="300" class="alignnone size-full wp-image-1885" /></a>

<strong>如何理解上述代码</strong>

对于初学者很容易对上述代码迷惑。常见的几个问题列举：

<h1 id="4">为什么要用 HBitMap 去 LoadImage，而不是直接用 DC 去 Load？</h1>
按照博主的思路来描述一下这个问题吧，画图可以简单的分成三个部分，分别是：
<font color="orange">载体</font>（如白纸、油画画板）、<font color="orange">工具</font>（如2B铅笔、马克笔）、<font color="orange">颜料</font>。

对应到GDI程序中，使用画笔可以看成：<font color="orange">载体</font>（DC）、<font color="orange">工具</font>（画笔 HPEN）、<font color="orange">颜料</font>（<font color="blue">CreatePen</font> 函数中传入）。

那么对应加载位图可以这样看：<font color="orange">载体</font>（DC）、<font color="orange">工具</font>（？）、<font color="orange">颜料</font>（<font color="blue">LoadImage</font> 中指定图片）

这样很明显可以看到缺少一个工具加载位图的工具。也就是我们的 <font color="violet">HBITMAP</font> 对象。

这里拓展一下GDI中可以在DC用来绘制的工具：
<table>
<tr><th>对象</th><th>通过什么函数创建</th></tr>
<tr><td>Bitmap</td><td><font color="blue">CreateBitmap</font>, <font color="blue">CreateBitmapIndirect</font>, <font color="blue">CreateCompatibleBitmap</font>, <font color="blue">CreateDIBitmap</font>, <font color="blue">CreateDIBSection</font>。<br>Bitmap对象只能被缓存DC（通过 <font color="blue">CreatCompatibleDC</font>创建）选中，并且单个bitmap不能同时被多个DC选中。</td></tr>
<tr><td>Brush</td><td><font color="blue">CreateBrushIndirect</font>, <font color="blue">CreateDIBPatternBrush</font>, <font color="blue">CreateDIBPatternBrushPt</font>, <font color="blue">CreateHatchBrush</font>, <font color="blue">CreatePatternBrush</font>, <font color="blue">CreateSolidBrush</font></td></tr>
<tr><td>Font</td><td><font color="blue">CreateFont</font>, <font color="blue">CreateFontIndirect</font></td></tr>
<tr><td>Pen</td><td><font color="blue">CreatePen</font>, <font color="blue">CreatePenIndirect</font></td></tr>
<tr><td>Region</td><td><font color="blue">CombineRgn</font>, <font color="blue">CreateEllipticRgn</font>, <font color="blue">CreateEllipticRgnIndirect</font>, <font color="blue">CreatePolygonRgn</font>, <font color="blue">CreateRectRgn</font>, <font color="blue">CreateRectRgnIndirect</font></td></tr>
</table>

此列表出处见 <a target="_blank" href="http://msdn.microsoft.com/en-us/library/dd162957(v=vs.85).aspx">SelectObject function on MSDN</a>

<h1 id="5">为什么要用 LoadImage 到 HBitMap，然后让 mdc 去 select，然后再让 mdc 复制到 hdc？</h1>

如果C语言基础学的好的话，那么这个问题也可以用一个很简单的角度去看待：
1.申请缓存空间
2.加载数据到缓存
3.输出数据（将缓存中的数据写入到目标内存）

以基础的C语言代码为例，假设是“输出用户输入的一个整数”，那么C语言代码如下：

```c
// 1.(申请缓存空间) 声明一个4字节的int型变量，用于缓存用户输入
int num;
// 2.(加载数据到缓存) 将用户输入的数字加载到num中
scanf("%d", &num);
// 3.(将缓存中的数据写入到目标内存) 输出 num 到屏幕（将num的值写入到显存）
printf("你输入的是:%d n", num);
```

对应到加载图片的程序就可以这样理解了。

```c
void Paint(HWND hwnd)
{
	PAINTSTRUCT ps;
	HDC hdc;
	HDC	mdc;
	HBITMAP hbmp;

	hdc = BeginPaint(hwnd, &ps); 

	// 1.(申请缓存空间) 创建缓存DC
	mdc = CreateCompatibleDC(hdc);

	// 2.(加载数据到缓存) 通过 Hbitmap 加载数据到 缓存DC
	hbmp = (HBITMAP)LoadImage( ... );
	SelectObject(mdc, hbmp);

	// 3.(将缓存中的数据写入到目标内存) 将缓存DC中的位图复制到窗口DC上
	BitBlt( ... );

	DeleteObject(hbmp);
	DeleteDC(mdc);
	EndPaint(hwnd, &ps);
}
```

这代码也就是看起来长了一点，没什么大不了的，本质上还是基础的程序逻辑。区别仅仅在于：
1.缓存的空间从 <font color="blue">int</font> 换成了 <font color="blue">HDC</font>。
2.加载数据的方法从使用 <font color="blue">scanf</font> 换成了 <font color="blue">LoadImage</font> 和 <font color="blue">SelectObject</font>。
3.输出数据的对象从 <font color="blue">int</font>类型的<font color="violet">num</font> 写入到显存，换成了 <font color="blue">HDC</font>类型的<font color="violet">mdc</font> 写入到 <font color="blue">hdc</font>；输出数据的方法从 <font color="blue">printf</font> 换成了 <font color="blue">BitBlt</font>。

PS:引用博主一句 <del>装逼</del> 的话来总结一下上面的对比：<font color="red">“程序做并且只在做两件事，一、读数据，二、写数据”</font>

<h1 id="6">为什么不直接让 hdc 直接去 select 图片的 HBitMap？</h1>

1.首先上文有提到过 Bitmap 对象只能被缓存DC (Memory DC，通过 <font color="blue">CreateCompatibleDC</font> 创建的)选中。

2.其次，就算情况1不存在，bitmap 可以被 hdc 选中，这在程序的逻辑上也是一件很别扭的事情。依旧是套用 C语言基础的程序来看这个问题：

```c
// 1.不申请缓存空间

// 2.3.直接获取数据并输出
printf("你输入的是:%d n", scanf( ? ) );
```

或者这样：

```c
// 1.不申请缓存空间

// 2.3.直接获取数据并输出
printf("你输入的是:%s n", gets( ? ) );
```

基础好的可以马上发现上面两个示意的代码都是没法实现的。当然，如果你依旧觉得这个合理也是可以的，毕竟在其他的语言（比如python）里面这种情况是可以实现的。但是这样写的话，会有如下两种情况：
<ol>
<li><strong>不自由</strong>。无法修改该数据，只能死板的输出。</li>
<li><strong>效率低</strong>。没有缓存，要输出的时候必须要当时加载，下一次再次用到的时候又要重新加载。</li>
</ol>
综上。缓存DC是有存在的必要。

<h1 id="7">修改图片之后再显现的实例</h1>
为了照应上文，这里附上一个修改缓存DC中图片然后再显示到窗口的例子。

```c
void Paint(HWND hwnd)
{
	PAINTSTRUCT ps;
	HDC hdc;
	HDC	mdc;
	HBITMAP hbmp; // 位图绘制对象句柄

	hdc = BeginPaint(hwnd, &ps); 

	// 加载图片到缓存 DC
	mdc = CreateCompatibleDC(hdc);
	hbmp = (HBITMAP)LoadImage(NULL, "E:\bg.bmp", IMAGE_BITMAP, WINDOW_WIDTH, WINDOW_HEIGHT, LR_LOADFROMFILE);
	SelectObject(mdc, hbmp);

	// 修改缓存DC (在缓存的图片上写字)
	TextOut(mdc, 0,0, TEXT("Hi, 缓存DC你好。"), strlen(TEXT("Hi, 缓存DC你好。")));

	// 将缓存DC中的位图复制到窗口DC上
	BitBlt(hdc, 0,0, WINDOW_WIDTH, WINDOW_HEIGHT, mdc, 0,0, SRCCOPY);

	DeleteObject(hbmp);
	DeleteDC(mdc);
	EndPaint(hwnd, &ps); 
}
```

效果图：
<a href="http://www.lellansin.com/wp-content/uploads/2014/07/修改缓存DC.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2014/07/修改缓存DC.jpg" alt="修改缓存DC" width="400" height="300" class="alignnone size-full wp-image-1886" /></a>

<h1><a href="http://www.lellansin.com/tutorials/windows-%E7%BC%96%E7%A8%8B%E4%B9%8B%E8%B7%AF#windows-gdi" target="_blank">教程索引</a></h1>
