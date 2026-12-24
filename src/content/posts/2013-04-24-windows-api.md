---
title: "Windows API教程（三） 文件系统"
description: "索引 概念简介 文件对象 文件流 文件句柄 文件指针 文件系统操作 常见 API 高级文件操作 本讲程序功能列表 CreateFile 具体参数 返回值 DeleteFile 参数 返回值 CopyFile、MoveFile、FindFirstFile ReadFile GetCurrentD..."
date: 2013-04-24T00:03:43+08:00
permalink: "/2013/04/24/windows-api教程（三）-文件系统/"
lang: "zh"
categories: ["C/C++", "Windows"]
tags: ["windows api", "windows 编程"]
wpId: 675
---

<h1>索引</h1>

<ul>
<li>概念简介</li>
	<ul><li>文件对象</li>
	<li>文件流</li>
	<li>文件句柄</li>
	<li>文件指针</li></ul>
<li>文件系统操作 常见 API</li>
	<ul><li>高级文件操作</li></ul>
<li>本讲程序功能列表</li>
<li>CreateFile</li>
	<ul><li>具体参数</li>
	<li>返回值</li></ul>
<li>DeleteFile</li>
	<ul><li>参数</li>
	<li>返回值</li></ul>
<li>CopyFile、MoveFile、FindFirstFile</li>
<li>ReadFile</li>
<li>GetCurrentDirectory、FindNextFile</li>
<li>更多改进</li>
<li>学习方法小结</li>
</ul>

<h1>本讲程序功能列表</h1>

<table>
	<tr><th>程序名</th><th>功能</th></tr>
	<tr><td><font color="blue">touch</font></td><td><a href="#touch">创建文件</a></td></tr>
	<tr><td><font color="blue">rm</font></td><td><a href="#rm">删除文件</a></td></tr>
	<tr><td><font color="blue">cp</font></td><td><a href="#cp">复制文件</a></td></tr>
	<tr><td><font color="blue">mv</font></td><td><a href="#mv">移动文件</a></td></tr>
	<tr><td><font color="blue">cat</font></td><td><a href="#cat">查看文件内容</a></td></tr>
	<tr><td><font color="blue">ls</font></td><td><a href="#ls">列举当前目录下文件</a></td></tr>
</table>

那么说到文件系统，实际上本节讨论的反而不是文件系统本身的问题。因为文件系统本身是个很复杂的东西，从Windows诞生到现在已经经历过好几种文件系统 如FAT16、FAT32、到现在的NTFS等等。撇开windows不谈，linux平台下的文件系统更是多的去了，什么ext系列reiserfs、xfs、jfx等等，真心很多。

那么博主这里讨论的文件系统主要是讨论windows下围绕文件系统的的一系列操作。自然还包括一系列的文件系统基本概念。

<h2>文件对象</h2>

学过C++的可能比较好理解，学过C的可以把文件对象当成是标准库中操作文件的FILE结构体。

<h2>文件流</h2>

当我们开始操作一个文件的时候，这个文件的打开关闭都由程序控制，而其中的内容是可以动态增减的，这样的情况类似水流一般，我们把这样的文件状态称作文件流。

<h2>文件句柄</h2>

当我们打开文件的时候，系统分配的一个句柄标识。

<h2>文件指针</h2>

博主看来，这个通常是文件读写操作时，存储相对于文件起始位置的一个指针。

<h1>文件系统操作 常见 API</h1>

<table>
	<tr><td>CreateFile</td><td>创建、打开文件</td></tr>
	<tr><td>ReadFile</td><td>读取文件内容</td></tr> 
	<tr><td>WriteFile</td><td>写入文件内容</td></tr>
	<tr><td>SetFilePointer</td><td>移动文件指针</td></tr>
	<tr><td>SetEndOfFile</td><td>设置文件结尾标志</td></tr>
	<tr><td>CopyFile</td><td>文件拷贝</td></tr>
	<tr><td>DeleteFile</td><td>文件删除</td></tr>
	<tr><td>MoveFile</td><td>文件移动</td></tr>
	<tr><td>CreateDirectory</td><td>创建一个目录</td></tr>
	<tr><td>RemoveDirectory</td><td>删除一个目录</td></tr>
	<tr><td>GetCurrentDirectory</td><td>获取当前程序所在目录</td></tr>
	<tr><td>SetCurrentDirectory</td><td>设置当前程序所在目录</td></tr>
	<tr><td>FindFirstFile</td><td>查找指定目录下的第一个文件</td></tr>
	<tr><td>FindNextFile</td><td>查找下一个文件</td></tr>
	<tr><td>LockFile</td><td>文件锁定</td></tr>
	<tr><td>UnlockFile</td><td>文件解锁</td></tr>
	<tr><td>GetFileType</td><td>获取文件类型</td></tr>
	<tr><td>GetFileSize</td><td>获取文件的大小</td></tr>
	<tr><td>GetFileAttributes</td><td>获取文件属性</td></tr>
	<tr><td>SetFileAttributes</td><td>设置文件属性</td></tr>
	<tr><td>GetFileTime</td><td>获取文件时间</td></tr>
	<tr><td>GetFileInformationByHandle</td><td>获取文件信息</td></tr>
	<tr><td>GetFullPathName</td><td>获取文件的完整路径</td></tr>
	<tr><td>GetModuleFileName</td><td>获取当前模块全路径</td></tr>
</table>

文档详见：<a rel="nofollow" href="http://msdn.microsoft.com/en-us/library/windows/desktop/aa364232(v=vs.85).aspx">MSDN 文件操作 详细文档</a>

<h2>高级文件操作</h2>

<table>
	<tr><td>CreateFileMapping</td><td>创建文件的映射对象</td></tr>
	<tr><td>MapViewOfFile</td><td>创建视图，将创建的文件映射对象到当前进程的地址空间中</td></tr>
	<tr><td>FlushViewOfFile</td><td>将视图中数据都写入磁盘，对视图的操作都会反映到磁盘上的文件中</td></tr>
	<tr><td>OpenFileMapping</td><td>打开已存在的文件映射</td></tr>
	<tr><td>UnmapViewOfFile</td><td>取消文件映射</td></tr>
	<tr><td>QueryDosDevice</td><td>查询 MS-DOS 设备的名称</td></tr>
</table>

详细参见：<a rel="nofollow" href="http://msdn.microsoft.com/en-us/library/windows/desktop/aa366781(v=vs.85).aspx">MSDN 内存操作 详细文档</a>

<h1>CreateFile</h1>

各位可以跟着博主的步骤慢慢的开始学着使用windows API。那么我们先来做些小应用，准备实现一个功能，即创建一个空的文件。

那么我们先去翻查 API 的列表，发现了 CreateFile 这个函数，如果读者以后再编程的时候没有找到合适的 API 可以直接上 微软的官方网站 MSDN 上面找完整的 API 目录。

CreateFile 的 MSDN 官方文档可以找到：<a rel="nofollow" href="http://msdn.microsoft.com/en-us/library/windows/desktop/aa363858(v=vs.85).aspx">CreateFile function</a>

最后看到函数原型：

```c
HANDLE WINAPI CreateFile(
  _In_      LPCTSTR lpFileName,			// 文件名
  _In_      DWORD dwDesiredAccess,		// 访问方式
  _In_      DWORD dwShareMode,			// 共享模式
  _In_opt_  LPSECURITY_ATTRIBUTES lpSecurityAttributes,	// 安全属性
  _In_      DWORD dwCreationDisposition,// 创建凡是
  _In_      DWORD dwFlagsAndAttributes,	// 文件属性
  _In_opt_  HANDLE hTemplateFile		// 模板文件句柄 
);
```

那么首先稍微了解一下，<font color="purple">_In_</font>和 <font color="purple">_In_opt_</font>，如同第一节中提到过的 far 和 near 这两个也是用来做标识的宏，其中<font color="purple">_In_</font>表示该参数是一个输入参数，即数值直接传入；<font color="purple">_Out_</font>则是指输出参数，一般传入指针，函数执行中会通过指针对该实参赋值；而<font color="purple">_opt_</font>选项是表示该参数是可选的，即，可以设置为空。

<h2>具体参数</h2>

<font color="blue">lpFileName</font> <font color="grey">输入参数</font>

操作对象文件的<font color="blue">相对路径</font>或<font color="blue">绝对路径</font>。需要注意的就是文件名中的特殊字符，比如空格需要转义等等，还有就是文件名的长度不要超过系统限制（ANSI版 请使用 MAX_PATH 宏）。 

<font color="blue">dwDesiredAccess</font> <font color="grey">输入参数</font>

指明对文件对象的操作存取方式，最常用的是 
<table>
	<tr><th>常量</th><th>通用意义 (Generic meaning)</th></tr>
	<tr><td><font color="purple"></font><font color="purple">GENERIC_READ</font></td><td>读取权限</td></tr>
	<tr><td><font color="purple">GENERIC_WRITE</font></td><td>写入权限</td></tr>
	<tr><td><font color="purple">GENERIC_EXECUTE</font></td><td>执行权限</td></tr>
	<tr><td><font color="purple">GENERIC_ALL</font></td><td>所有权限</td></tr>
</table>
你可以设置文件打开是读(<font color="purple">GENERIC_READ</font>)还是写(<font color="purple">GENERIC_WRITE</font>)亦或是读写 (<font color="purple">GENERIC_READ</font> | <font color="purple">GENERIC_WRITE</font>)。

<font color="blue">dwShareMode</font> <font color="grey">输入参数</font>

共享模式。指明与其他进程是否共享该文件，可以是共享读(FILE_SHARE DELETE)、共享写(FILE_SHARE_WRITE)、共享删除(FILE_SHARE．READ)，如果要指明多个属性，使用“位与～‘I”运算。如果指明上述参数，其他进程就可以对文件进行相关操作。如果本进程需要独占本文件，则将本参数设置为 0。

<table>
<tr><th>值</th><th>意义</th></tr>
<tr><td>0</td><td>阻止其他进程对当前文件或设备进行删除或读写</td></tr>
<tr>
	<td><font color="purple">FILE_SHARE_DELETE</font></td>
	<td>允许其他进程通过 “删除” 权限打开。
因此其他进程无法通过 “删除” 权限打开当前文件或设备。
如果没有设置该项，但是该文件或设备已经以 “删除” 的权限打开，那么 这个方法会调用失败。
注： “删除”  权限 允许 “删除” 和重命名操作。
</td></tr>
<tr>
	<td><font color="purple">FILE_SHARE_READ</font></td>
	<td>允许其他进程通过 “读取” 权限打开。
因此其他进程无法通过 “读取” 权限打开当前文件或设备。
如果没有设置该项，但是该文件或设备已经以 “读取” 的权限打开，那么 这个方法会调用失败。
</td></tr>
<tr>
	<td><font color="purple">FILE_SHARE_WRITE</font></td>
	<td>允许其他进程通过 “写入” 权限打开。
因此其他进程无法通过“写入”权限打开当前文件或设备。
如果没有设置该项，但是该文件或设备已经以 “写入” 的权限打开，或者已经有一个文件以执行的权限打开，那么这个方法会调用失败。
</td></tr>
</table>

<font color="blue">lpSecurityAttributes</font> <font color="grey">输出参数（可选）</font>

指向 SECURITY_ATTRIBUTES结构的指针，表示本文件句柄的安全属性，能影响其是否可被子进程继承等操作。如果设定为NULL，则子进程不可继承本句柄。SECURITY ATTRIBUTES 结构不常用，对此数据结构的设置，涉及Windows系统中对权限管理的原理，在本节中不作详细说明。 

<font color="blue">dwCreationDisposition</font> <font color="grey">输入参数</font>

<table>
<tr>
	<th>Value</th><th>Meaning</th>
</tr>

<tr>
	<td><font color="purple">CREATE_ALWAYS</font></td>
	<td>总是创建一个新文件。
如果指定的文件存在并且是可写的，这个方法会清除内容，重写一遍。这样的情况下，即使成功了 last-error(类似于C中的错误流)也会被设置成 <font color="purple">ERROR_ALREADY_EXISTS</font> (183)。
如果指定的文件不存在并且文件名是一个有效路径，一个新的文件会被创建， 函数调用成功, 并且 last-error 会被设置成 0。
更多的信息， see the Remarks section of this topic。
</td></tr>

<tr>
	<td><font color="purple">CREATE_NEW</font></td>
	<td>仅当该文件不存在时创建一个新文件。
如果指定的文件存在，这个方法会失败 并且 last-error 会被设置成 <font color="purple">ERROR_FILE_EXISTS</font> (80)。
如果指定的文件不存在并且文件名是一个可写目录下的有效路径，一个新的文件会被创建。
</td></tr>

<tr>
	<td><font color="purple">OPEN_ALWAYS</font></td>
	<td>总是打开这个文件。
如果指定的文件 存在， 函数调用成功 并且 last-error 会被设置成 <font color="purple">ERROR_ALREADY_EXISTS</font> (183)。
如果指定的文件不存在，并且文件名是一个可写目录下的有效路径，该函数会创建一个文件并且 last-error 会被设置成 0。
</td></tr>

<tr>
	<td><font color="purple">OPEN_EXISTING</font></td>
	<td>仅当该文件或设备存在时，打开它。
如果指定的文件或设备不存在，这个方法会失败 并且 last-error 会被设置成 <font color="purple">ERROR_FILE_NOT_FOUND</font> (2)。
</td></tr>

<tr>
	<td><font color="purple">TRUNCATE_EXISTING</font></td>
	<td>打开一个文件并且清空(truncates)它(仅当该文件存在)。
如果指定的文件 不存在,这个方法会失败 并且 last-error 会被设置成 <font color="purple">ERROR_FILE_NOT_FOUND</font> (2)。
这个过程的调用必须设置 dwDesiredAccess 参数为 GENERIC_WRITE 。
</td></tr>
</table>

<font color="blue">dwFlagsAndAttributes</font> <font color="grey">输入参数</font>

文件属性和文件标志。一般情况下文件属性较常用，而操作标志不常用，可以使用“1”运算符指定多个属性和标志。 

<table>

<tr>
	<th>属性</th><th>意义</th>
</tr>
<tr>
	<td><font color="purple">FILE_ATTRIBUTE_ARCHIVE</font></td>
	<td>存档文件 应用程序 使用这个属性来 标记文件的 备份或删除</td>
</tr>
<tr>
	<td><font color="purple">FILE_ATTRIBUTE_ENCRYPTED</font></td>
	<td>加密文件, 这意味着文件中的所有数据都是加密的. 对于一个目录而言, 这意味着其包含的文件以及子目录都默认是加密的。 更多的信息，请搜索 File Encryption。
如果 <font color="purple">FILE_ATTRIBUTE_SYSTEM</font> 也同时被设置，那么该属性不会起任何作用。
PS: 该属性在 windows 的家庭版、家庭高级版、Starter或者ARM版本上不支持</td>
</tr>
<tr>
	<td><font color="purple">FILE_ATTRIBUTE_HIDDEN</font></td>
	<td>隐藏文件。 请不要将其放在普通的目录下.</td>
</tr>
<tr>
	<td><font color="purple">FILE_ATTRIBUTE_NORMAL</font></td>
	<td>未设置其他属性。只能单独使用(不能 “|” )</td>
</tr>
<tr>
	<td><font color="purple">FILE_ATTRIBUTE_OFFLINE</font></td>
	<td>离线存储文件该属性表明文件数据被物理的移动到离线存储器(offline storage)。
该属性通常用于操作远程文件。应用程序请不要随意地设置该属性.</td>
</tr>
<tr>
	<td><font color="purple">FILE_ATTRIBUTE_READONLY</font></td>
	<td>文件只读</td>
</tr>
<tr>
	<td><font color="purple">FILE_ATTRIBUTE_SYSTEM</font></td>
	<td>系统文件。</td>
</tr>
<tr>
	<td><font color="purple">FILE_ATTRIBUTE_TEMPORARY</font></td>
	<td>临时文件
更多的信息, see the Caching Behavior section of this topic.</td>
</tr>

</table>

<font color="blue">hTemplateFile</font> <font color="grey">输入参数（可选）</font>

当存取权限包括 <font color="purple">GENERIC_WRITE</font> 时，可以设置为一个模板
文件的句柄。一般情况下，可设置为 <font color="purple">NULL</font>，表示不使用模板文件。

<h2>返回值</h2>

如果成功则返回HANDLE数据类型的文件的句柄，如果失败，则返回 <font color="purple">NVALID_HANDLE_VALUE</font>，想要查看具体的错误情况请使用 <font color="blue">GetLastError</font> 函数。 

<h1 id="touch">touch 创建文件</h1>

是否被上述详细的列表给看花眼了？好吧，各位淡定，这个只是给大家举个例子，表示每个函数的详细信息都是可以查得到的（如果搜不到中文的，就老老实实的上MSDN吧）

那么我们继续准备实现一个功能，即创建一个空的文件。只需要简单的调用该函数即可，那么大家打开各自的IDE准备开始编写，注意我们要建的项目类型是空项目，就是刚出来什么都没有的那种，项目名称最好是叫 touch （因为最后生成的exe名称就是你的项目名称）并且注意你的项目所保存的路径，因为等会程序写好了是要切换到那个目录的。

空项目建好之后，在源代码文件夹处右键新建一个 .c 文件（不行先用.cpp文件也是可以的）：

main.c

```c
#include <windows.h>
#include <stdio.h>	// for printf
void help();

int main(int argc, char const *argv[])
{
	int i;

	// 参数数目为1 即用户只输入程序名，程序仅收到一个参数
	if (argc == 1)
	{
		help();
		return 0;
	}

	// 遍历指针数组所指向的参数
	for (i = 1; i < argc; i++)
	{
		CreateFile(
			argv[i],				// 文件名
			GENERIC_WRITE,			// 写入权限
			0,						// 阻止其他进程访问
			NULL,					// 子进程不可继承本句柄
			CREATE_NEW,				// 仅不存在时创建新文件
			FILE_ATTRIBUTE_NORMAL,	// 普通文件
			NULL);					// 不适用模板文件
	}
	
	
	return 0;
}

void help()
{
	printf("创建新文件：");
	printf("touch <文件名1> <文件名2> ...");
}
```

编写好了之后，注意只需要生成即可<font color="blue">(快捷键F7,不用F5打开运行)</font>，生成之后就可以在debug目录下找到exe文件。这个时候我们打开cmd，切换到项目的Debug目录下（cmd基础操作见<a href="http://www.lellansin.com/cmd%E5%BA%94%E7%94%A8%E5%9F%BA%E7%A1%80-%E6%89%AB%E7%9B%B2%E6%95%99%E7%A8%8B.html" title="CMD 教程">《CMD扫盲教程》</a>）调用我们刚刚写的程序：

<a href="http://www.lellansin.com/wp-content/uploads/2013/04/touch.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/04/touch.jpg" alt="" title="touch" width="681" height="744" class="alignnone size-full wp-image-683" /></a>

可以看到调用程序很简单的就建立了三个txt文件，注意参数也是可以加路径的哦，例如 touch F:1.txt也是可以的。
那么，接下来我们就可以在某个地方建个专用文件夹来存放自己写的多个函数，例如 F:/mytools 目录，然后把刚刚的touch.exe复制到这个目录下，接着将 F:/mytools 添加到环境变量（<a href="http://www.lellansin.com/cmd-%E8%AE%BE%E7%BD%AEpath%E7%8E%AF%E5%A2%83%E5%8F%98%E9%87%8F.html" title="cmd 设置PATH环境变量" target="_blank">cmd 设置PATH环境变量</a>）。 以后 cmd 中就可以随时随地的用自己写的这些程序了。（博主是准备带大家写一系列的工具集）

<h1>DeleteFile</h1>

大家可以使用各种搜索引擎去搜索，百度不到就用谷歌。当然官方文档还是要去MSDN的，这边直接上MSDN就可以搜到了，注意MSDN的搜索关键字最好是 方法名+function，例如 DeleteFile Function : http://msdn.microsoft.com/en-us/library/windows/desktop/aa363915(v=vs.85).aspx

函数原型：

```c
BOOL WINAPI DeleteFile(
  _In_  LPCTSTR lpFileName	// 删除文件名
);
```

DeleteFile的功能是删除一个已存在的文件文件。

<h2>参数</h2> 

<font color="blue">lpFileName</font> <font color="grey">输入参数</font>

所要删除的文件的相对路径（如"1.txt"相对于当前的路径） 或绝对路径 （如"F:1.txt"）。 

<h2>返回值</h2> 

返回BOOL值，那么第一节的时候我们也看到过了 BOOL 其实就是int类型的同义字。如果该函数执行成功的话，会返回一个非零的数，如果失败的话，会返回零。想知道错误信息的话，就请使用 GetLastError 函数。

<h1 id="rm">rm 删除文件</h1>

这个函数的参数很少，但是大家也不要小觑。那么我们现在再来调用这个API实现个小功能。那就是删除文件。

还是跟上面一样，空项目，项目名称 “rm” （最后生成exe的名称）。

```c
#include <windows.h>
#include <stdio.h>	// for printf

#define FILE_DEL_MAX 10

void help();

struct _del_attr {
	int Force_del;	// 强制删除选项
} ;

struct _del_list {
	const char *File_to_Del[FILE_DEL_MAX]; // 待删文件列表
	int count;				// 待删文件数量
	struct _del_attr Attr;	// 删除选项
} Delete_list = {0};

int main(int argc, const char *argv[])
{
	int i;
	char cmd;

	if(argc == 1)
	{
		help();
	}

	// 遍历参数
	for (i = 1; i < argc; i++)
	{
		// 获取参数选项
		if( *argv[i] == '-') // 如果当前指向字符串的第一个为 '-'
		{
			if( strcmp( argv[i], "-f" ) == 0 )
			{
				Delete_list.Attr.Force_del = 1;
			}
		} else // 保存文件路径
		{			
			Delete_list.File_to_Del[Delete_list.count] = argv[i];
			// printf("待删文件路径 [%s] 已保存n", Delete_list.File_to_Del[Delete_list.count]);
			Delete_list.count++;
			// printf("目前待删文件数目 %dn", Delete_list.count);
		}
	}

	// 遍历待删文件列表
	for (i = 0; i < Delete_list.count; i++)
	{
		if( Delete_list.Attr.Force_del == 1 ) // 是否强制删除
		{			
			if( !DeleteFile( Delete_list.File_to_Del[i] ) ) // 如果非零则删除失败
			{
				printf("删除文件错误：%xn",GetLastError());
			}
		}else
		{	// 询问是否删除
			printf("是否要删除文件 [%s] ？(y/n)", Delete_list.File_to_Del[i] );
			scanf("%c", &cmd);
			getchar(); // 回收回车
			if ( cmd == 'y' )
			{
				if( !DeleteFile( Delete_list.File_to_Del[i] ) ) // 如果非零则删除失败
				{
					printf("删除文件错误：%xn",GetLastError());
				}else
				{
					printf("文件 [%s] 已删除n", Delete_list.File_to_Del[i]);
				}
			}
		}
	}
}

void help()
{
	printf("删除文件：n");	
	printf("rm <文件名1> <文件名2> ... [-选项]n");	
	printf("选项： -f 强制删除");
}
```

写好之后，生成exe，打开cmd 切换到该目录下测试一下：

```bash
Microsoft Windows [版本 6.1.7601]
版权所有 (c) 2009 Microsoft Corporation。保留所有权利。

# 切换目录
C:UsersLellansin>cd F:WorkspaceCrmDebug

# 切换盘符
C:UsersLellansin>F:

# dir 查看文件列表
F:WorkspaceCrmDebug>dir

04/24/2013  09:31 PM    <DIR>          .
04/24/2013  09:31 PM    <DIR>          ..
04/24/2013  09:26 PM            32,256 rm.exe
04/24/2013  09:26 PM           231,948 rm.ilk
04/24/2013  09:26 PM           412,672 rm.pdb

# 调用我们写的help函数
F:WorkspaceCrmDebug>rm
删除文件：
rm <文件名1> <文件名2> ... [-选项]
选项： -f 强制删除

# touch 创建两个文件
F:WorkspaceCrmDebug>touch 1.txt 2.txt

F:WorkspaceCrmDebug>dir

04/24/2013  09:32 PM    <DIR>          .
04/24/2013  09:32 PM    <DIR>          ..
04/24/2013  09:32 PM                 0 1.txt
04/24/2013  09:32 PM                 0 2.txt
04/24/2013  09:26 PM            32,256 rm.exe
04/24/2013  09:26 PM           231,948 rm.ilk
04/24/2013  09:26 PM           412,672 rm.pdb

# 调用我们写的函数来删除刚刚的两个文件
F:WorkspaceCrmDebug>rm 1.txt 2.txt
是否要删除文件 [1.txt] ？(y/n)y
文件 [1.txt] 已删除
是否要删除文件 [2.txt] ？(y/n)y
文件 [2.txt] 已删除

# 查看发现文件已删除
F:WorkspaceCrmDebug>dir

04/24/2013  09:32 PM    <DIR>          .
04/24/2013  09:32 PM    <DIR>          ..
04/24/2013  09:26 PM            32,256 rm.exe
04/24/2013  09:26 PM           231,948 rm.ilk
04/24/2013  09:26 PM           412,672 rm.pdb
```

那么大家在修改测试的时候只需要使用vs的<font color="blue">生成</font>功能(F7)即可，只不过要注意，如果修改代码生成没改变请使用 “<font color="blue">重新生成</font>” 选项(Ctrl+Alt+F7)。测试好了之后，确认功能实现无误，就可以把这个rm.exe拷贝到我们的 F:mytools 下了。哟西，又多了一个工具。

<h1>CopyFile、MoveFile、FindFirstFile</h1>

按照前两个的流程我们可以很简单的过一下，查查资料，然后写个小工具简单的尝试一下。

```c
# 文件复制
BOOL WINAPI CopyFile(
  _In_  LPCTSTR lpExistingFileName,	// 源文件名(路径)
  _In_  LPCTSTR lpNewFileName,		// 新文件名(路径)
  _In_  BOOL bFailIfExists			// 是否避免覆盖
);

# 文件剪切
BOOL WINAPI MoveFile(
  _In_  LPCTSTR lpExistingFileName,	// 原文件名(路径)
  _In_  LPCTSTR lpNewFileName		// 新文件名(路径)
);

# 查找目录下的第一个文件
HANDLE WINAPI FindFirstFile(
  _In_   LPCTSTR lpFileName,				// 待查目录
  _Out_  LPWIN32_FIND_DATA lpFindFileData	// 找到的文件(输出参数)
);
```

<h1 id="cp">cp 复制文件</h1>

```c
#include <windows.h>
#include <stdio.h>	// for printf
#include <string.h>	// for string operation

int isDirectory(char *path);
void help();

int main(int argc, char const *argv[])
{
	char file_src[MAX_PATH]={0};
	char file_dest[MAX_PATH]={0};

	// 只输入程序名 和一个参数则调用help
	if (argc <= 2)
	{
		help();
		return 0;
	}

	memmove(file_src, argv[1], strlen(argv[1]));
	memmove(file_dest, argv[2], strlen(argv[2]));

	if( isDirectory(file_dest) )
	{	// 如果第二个参数是目录, 则拼装新的文件路径
		sprintf(file_dest, "%s\%s", file_dest, file_src);
	}

	if( CopyFile(file_src, file_dest, 0) == 0)
		printf("文件复制失败！");
	
	return 0;
}

// 判断是否为目录
BOOL isDirectory(char *path)
{
	WIN32_FIND_DATA fd;
	BOOL rel = FALSE;
	char *p = path;
    
	// 查找到第一个文件的句柄
    HANDLE hFind = FindFirstFile(path, &fd);

	while(*p != '\0') p++;

    // 如果结尾是这两种符号就肯定是目录
    if( *(--p) == '\' || *(p) == '/' ) {
        *p = '\0';
        return TRUE;
    } 

	// 判断是否获取错误
	if(hFind != INVALID_HANDLE_VALUE)
	{
		// 文件信息按位与上目录属性, 非目录则全部置零
		if( fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY )
		{
			rel = TRUE;  
		}
		// 关闭查找句柄
		FindClose(hFind);
	}
    return rel;  
}

void help()
{
	printf("复制文件：n");
	printf("cp <文件名> <新路径>n");
	printf("cp <文件名> <新文件名>n");
	printf("cp <文件名> <新路径\新文件名>");
}
```

<h1 id="mv">mv 移动文件</h1>

类似的，只要改动一行代码就可以写出移动文件的程序来了。

```c
#include <windows.h>
#include <stdio.h>	// for printf
#include <string.h>	// for string operation

int isDirectory(char *path);
void help();

int main(int argc, char const *argv[])
{
	char file_src[MAX_PATH]={0};
	char file_dest[MAX_PATH]={0};

	// 只输入程序名 和一个参数则调用help
	if (argc <= 2)
	{
		help();
		return 0;
	}

	memmove(file_src, argv[1], strlen(argv[1]));
	memmove(file_dest, argv[2], strlen(argv[2]));

	if( isDirectory(file_dest) )
	{	// 如果第二个参数是目录, 则拼装新的文件路径
		sprintf(file_dest, "%s\%s", file_dest, file_src);
	}

	if( MoveFile(file_src, file_dest) == 0)
		printf("文件剪切失败！");
	
	return 0;
}

// 判断是否为目录
BOOL isDirectory(char *path)
{
	WIN32_FIND_DATA fd;
	BOOL rel = FALSE;
	char *p = path;
    
	// 查找到第一个文件的句柄
    HANDLE hFind = FindFirstFile(path, &fd);

	while(*p != '\0') p++;

    // 如果结尾是这两种符号就肯定是目录
    if( *(--p) == '\' || *(p) == '/' ) {
        *p = '\0';
        return TRUE;
    } 

	// 判断是否获取错误
	if(hFind != INVALID_HANDLE_VALUE)
	{
		// 文件信息按位与上目录属性, 非目录则全部置零
		if( fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY )
		{
			rel = TRUE;  
		}
		// 关闭查找句柄
		FindClose(hFind);
	}
    return rel;  
}

void help()
{
	printf("剪切文件：n");
	printf("mv <文件名> <新路径>n");
	printf("mv <文件名> <新文件名>n");
	printf("mv <文件名> <新路径\新文件名>");
}
```

如果读者有跟着一起写的话，那么现在环境变量中应该已经有了4个小程序，那么我们现在来对这几个小程序做下测试：

```bash
# 新建目录 test
C:>mkdir test

# 切换
C:>cd test
# 创建两个文件

C:test>touch hello.txt list.txt

# 导入一些数据进去
C:test>echo "hello world" > hello.txt && dir > list.txt

# 查看当前文件下的列表
C:test>dir

04/26/2013  12:16 AM    <DIR>          .
04/26/2013  12:16 AM    <DIR>          ..
04/26/2013  12:16 AM                17 hello.txt
04/26/2013  12:16 AM               352 list.txt

# 复制hello.txt的副本hello2.txt
C:test>cp hello.txt hello2.txt

# 剪切hello.txt 到 hi.txt (相当于重命名)
C:test>mv hello.txt hi.txt

C:test>dir

04/26/2013  12:17 AM    <DIR>          .
04/26/2013  12:17 AM    <DIR>          ..
04/26/2013  12:16 AM                17 hello2.txt
04/26/2013  12:16 AM                17 hi.txt
04/26/2013  12:16 AM               352 list.txt

# 强制删除3个文件
C:test>rm hello2.txt hi.txt list.txt -f

C:test>dir

04/26/2013  12:18 AM    <DIR>          .
04/26/2013  12:18 AM    <DIR>          ..

C:test>
```

那么博主就做了这些测试，实际上 cp 和 mv 的第二个参数可以直接给一个不同的路径名的，比如cp 1.txt ../ 就是将1.txt复制到上级目录。（"."是当前目录, ".."是上级目录）

<h1>ReadFile</h1>

```c
#读取文件内容
BOOL WINAPI ReadFile(
  _In_         HANDLE hFile,
  _Out_        LPVOID lpBuffer,
  _In_         DWORD nNumberOfBytesToRead,
  _Out_opt_    LPDWORD lpNumberOfBytesRead,
  _Inout_opt_  LPOVERLAPPED lpOverlapped
);
```

<h1 id="cat">cat 查看文件内容</h1>

那么这里带大家写一个类似 CMD 中 type 命令的程序，功能是读取一个文件并在 CMD 上显示。

```c
#include <windows.h>
#include <stdio.h>	// for printf
void help();

int main(int argc, char const *argv[])
{
	HANDLE hFile;
	DWORD fileSize, readSize;
	char *buffer;

	if (argc == 2)
	{
		hFile = CreateFile(
			argv[1],				// 文件名
			GENERIC_READ,			// 读取权限
			0,						// 阻止其他进程访问
			NULL,					// 子进程不可继承本句柄
			OPEN_EXISTING,			// 仅当该文件或设备存在时，打开它
			FILE_ATTRIBUTE_NORMAL,	// 普通文件
			NULL);					// 不适用模板文件

		if (hFile == INVALID_HANDLE_VALUE) 
		{ 
			printf("无法打开文件 "%s"n", argv[1]);
			return; 
		}

		fileSize = GetFileSize(hFile,NULL); // 获取文件大小
		buffer = (char *)malloc(fileSize + 1); // 获取一块内存
		buffer[fileSize] = '\0'; // 设置结尾

		ReadFile(
			hFile,		// 文件句柄
			buffer,		// 读取到的文件所存放的缓冲区
			fileSize,	// 要读取的字节数
			&readSize,	// 实际读取的字节数
			NULL		// 用 FILE_FLAG_OVERLAPPED 打开时所需的
		);

		printf(buffer);

		CloseHandle(hFile);
		free(buffer);
	} else 
	{
		help();
	}

	return 0;
}

void help()
{
	printf("浏览文件：");
	printf("cat <文件名>");
}
```

<h1>GetCurrentDirectory、FindNextFile</h1>

```c
# 获取当前目录
DWORD WINAPI GetCurrentDirectory(
  _In_   DWORD nBufferLength,	// 保存目录的变量大小
  _Out_  LPTSTR lpBuffer		// 保存目录的变量
);

# 获取下一个文件
BOOL WINAPI FindNextFile(
  _In_   HANDLE hFindFile,		// 相对文件句柄
  _Out_  LPWIN32_FIND_DATA lpFindFileData	// 获取文件信息(输出参数)
);
```

<h1 id="ls">ls 文件列表</h1>

那么这里博主带大家写个类似 dir 这样 cmd 命令的程序，功能就是列举出当前目录下的文件。依旧是空项目，项目名为 ls ，新建一个 .c 文件

```c
#include <windows.h>
#include <stdio.h>	// for sprintf
#include <string.h>	// for memmove

int main(int argc, const char *argv[])
{
	CHAR path[MAX_PATH] = {0};	// 待列路径
	CHAR szFilePath[MAX_PATH];	// 具体查找路径
    HANDLE hListFile;			// 获取到的文件句柄
	WIN32_FIND_DATA fileData;	// 查找到的文件数据 

	if(argc == 1)	// 只输入程序名则显示当前目录
	{		
        GetCurrentDirectory(MAX_PATH,path);
	}else if(argc == 2)	// 指定显示目录则显示指定目录
    {
        memmove(path, argv[1], strlen(argv[1]));
    }
    
    // 复制路径到具体查找路径
    lstrcpy(szFilePath, path);
	// 路径拼接通配符
	lstrcat(szFilePath, "\*");

	// printf("列表路径： [%s] n", szFilePath);

    // 查找路径下第一个文件/目录，获得句柄
    hListFile = FindFirstFile(szFilePath,&fileData);

    // 判断句柄是否获取到
    if(hListFile == INVALID_HANDLE_VALUE)
    {
        printf("错误：%d",GetLastError());
        return 1;
    } else {        
        do
        {	// 输出找到的文件名
            printf("%st", fileData.cFileName );
        }	// 查找下一个文件, 并获取其信息
        while(FindNextFile(hListFile, &fileData));
    }
    return 0;
}
```

cmd 测试一下：

```bash
# 列出当前目录下的文件
F:WorkspaceClsDebug>ls
.       ..      ls.exe  ls.ilk  ls.pdb

# 列出其他目录下的文件
F:WorkspaceClsDebug>ls F:WorkspaceC
.       ..      cp      hello   ls      mv      Project	Project2
rm      Snake   strcoll strxfrm Study   Test    touch	ScanPort   
```

那么一些基本的添加删除功能的工具集就这样做好了，是否稍稍有点成就感？实际上这些程序中还有很多可以改进的地方。

<h1>更多改进</h1>

1.touch 中如果新建 touch F:test1.txt 如果test文件夹不存在的话，那么文件1.txt就不能被创建，我们可以加个"-p" 参数简单的用CreateDirectory函数来改进这一功能。

2.rm 和 mv 还只能移动文件，不能移动文件夹，那么我们的目录操作也可以解决这个问题了。通过判断参数是不是目录，然后新建一个目标目录，再通过ls中FindNextFile的形式一个个删除或剪切过去。

3.通配符的问题，比如 rm 和 ls 这样的命令可以考虑添加 rm *.txt -f (强制删除所有txt文件) 还有 ls *.txt （列举所有txt文件） 这样方便的通配符（“*”号匹配任意字符）的情况来删除。

4.ls 命令不能区别文件和文件夹(可以给文件夹改个颜色：使用<a rel="nofollow" target="_blank" href="http://www.lellansin.com/c%E8%AF%AD%E8%A8%80-%E8%AE%BE%E7%BD%AE%E6%8E%A7%E5%88%B6%E5%8F%B0%E5%AD%97%E4%BD%93%E9%A2%9C%E8%89%B2-setconsoletextattribute.html" title="设置文字颜色">SetConsoleTextAttribute</a>函数)，还可以加个 "-l" 参数来将列表竖起来看，可以加个 "-a" 将一些特出的隐藏文件都显示出来。

这些都是可以改进的地方。读者可以自行尝试着来改进这些程序。相信有的读者也应该发现了，博主这里是在windows平台下实现linux下的一些常见命令^_^~ 嘛，算是一个系列吧，以后也会把这些改进之后的程序源码公开到网上。

<h1>学习方法小结</h1>

应该能改感觉到一点端倪，流程很简单： 

想实现功能 --&gt; 查找相应功能的API --&gt; 收集详细资料 --&gt; 使用该API

实际上 windows API 说白了就是这样，是对微软公司在windows系统平台上提供的系列函数的一个应用而已，过程都这样，查手册、收集资料神马的有的时候反而是最花时间的，至于难度，基本上不用担心API，依旧要注意的是C/C++本身的问题。

至于后来即将研究的进程、线程等，重点也是理解其编程的思想，因为最复杂的部分都已经被封装好了，我们只需要去调用API，学会如何使用罢了。

上一讲：<a href="http://www.lellansin.com/windows-%e7%bc%96%e7%a8%8b%e4%b9%8b%e8%b7%af%ef%bc%88%e4%ba%8c%ef%bc%89-%e5%8f%a5%e6%9f%84%e4%b8%8e%e5%86%85%e6%a0%b8.html" title="windows 编程之路（二） 句柄与内核">windows 编程之路（二） 句柄与内核</a>
下一讲：<a href="http://www.lellansin.com/?p=730" title="windows 编程之路（四） 进程编程">windows 编程之路（四） 进程编程</a>
