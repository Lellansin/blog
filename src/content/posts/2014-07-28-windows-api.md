---
title: "Windows API 教程（十） 注册表操作"
description: "RegOpenKeyEx RegCreateKey 创建注册表项实例 RegDeleteValue 删除注册表项值的实例 RegDeleteKey 删除注册表项键的实例 列举某个注册表项之下的所有子项实例 注册表设置开机自启动 注册表修改文件默认打开方式 注册表在系统中也是一个很重要的部分。通..."
date: 2014-07-28T18:11:26+08:00
permalink: "/2014/07/28/windows-api-教程（十）-注册表操作/"
lang: "zh"
categories: ["C/C++", "Windows"]
tags: ["windows api"]
wpId: 1811
---

<ul>
 	<li><a href="/?p=1811#RegOpenKeyEx">RegOpenKeyEx</a></li>
 	<li><a href="/?p=1811#RegCreateKey">RegCreateKey</a></li>
 	<li><a href="/?p=1811#创建注册表项实例">创建注册表项实例</a></li>
 	<li><a href="/?p=1811#RegDeleteValue">RegDeleteValue</a></li>
 	<li><a href="/?p=1811#删除注册表项值的实例">删除注册表项值的实例</a></li>
 	<li><a href="/?p=1811#RegDeleteKey">RegDeleteKey</a></li>
 	<li><a href="/?p=1811#删除注册表项键的实例">删除注册表项键的实例</a></li>
 	<li><a href="/?p=1811#列举某个注册表项之下的所有子项实例">列举某个注册表项之下的所有子项实例</a></li>
 	<li><a href="/%e6%9c%a8%e9%a9%ac%ef%bc%8c%e4%bd%a0%e5%a5%bd%ef%bc%81%ef%bc%88%e5%85%ab%ef%bc%89%e6%b3%a8%e5%86%8c%e8%a1%a8%e6%93%8d%e4%bd%9c.html" target="_blank" rel="noopener">注册表设置开机自启动</a></li>
 	<li><a href="/%e6%9c%a8%e9%a9%ac%ef%bc%8c%e4%bd%a0%e5%a5%bd%ef%bc%81%ef%bc%88%e5%85%ab%ef%bc%89%e6%b3%a8%e5%86%8c%e8%a1%a8%e6%93%8d%e4%bd%9c.html#how-to-update-file-open-program" target="_blank" rel="noopener">注册表修改文件默认打开方式</a></li>
</ul>
注册表在系统中也是一个很重要的部分。通过 win + R -&gt; regedit 可以调出系统自带的注册表编辑
<a href="http://www.lellansin.com/wp-content/uploads/2014/07/regedit.jpg"><img class="alignnone size-full wp-image-1795" src="http://www.lellansin.com/wp-content/uploads/2014/07/regedit.jpg" alt="regedit" width="260" height="195" /></a>

可以看到系统常用的注册表有五个大类：
<table>
<tbody>
<tr>
<th>名称</th>
<th>描述</th>
</tr>
<tr>
<td><span style="color:orange;">HKEY_CLASSES_ROOT</span></td>
<td>用于存储文档类型(type or classes)及其相关联的特性（如图标、打开方式等）。该类注册表中的信息常用于 Shell 和 COM 应用程序。</td>
</tr>
<tr>
<td><span style="color:orange;">HKEY_CURRENT_USER</span></td>
<td>用于存储当前用户的偏好（preferences）设置。其中包括当前用户的环境变量、项目组数据、颜色、字体、网络连接、应用程序偏好。</td>
</tr>
<tr>
<td><span style="color:orange;">HKEY_LOCAL_MACHINE</span></td>
<td>存储计算机的物理状态，包括总线类型数据、系统内存、已安装的硬件和软件。</td>
</tr>
<tr>
<td><span style="color:orange;">HKEY_USERS</span></td>
<td>存储用于新注册用户的默认配置以及当前用户的配置。</td>
</tr>
<tr>
<td><span style="color:orange;">HKEY_CURRENT_CONFIG</span></td>
<td>包含本地计算机系统的当前硬件简介信息。其中保存的信息仅描述当前硬件配置和标准配置之间的差异. 标准硬件配置的信息保存在 <span style="color:orange;">HKEY_LOCAL_MACHINE</span> 的 <span style="color:orange;">Software</span> 和 <span style="color:orange;">System</span> 键之中.

<span style="color:orange;">HKEY_CURRENT_CONFIG</span> 是 <span style="color:orange;">HKEY_LOCAL_MACHINESystemCurrentControlSetHardware ProfilesCurrent</span> 的别名.</td>
</tr>
</tbody>
</table>
更多信息，详见 <a href="http://msdn.microsoft.com/en-us/library/ms724836%28v=vs.85%29.aspx" target="_blank" rel="noopener">注册表预定义键(Predefined Keys)</a>
<h1 id="RegOpenKeyEx">RegOpenKeyEx</h1>
打开已存在的注册表项，更多信息详见 <a href="http://msdn.microsoft.com/en-us/library/ms724897(v=vs.85).aspx" target="_blank" rel="noopener">RegOpenKeyEx On MSDN</a>
<h2>函数原型</h2>
<pre>

```c
LONG WINAPI RegOpenKeyEx(
  _In_        HKEY hKey,        // 要打开的键的句柄
  _In_opt_    LPCTSTR lpSubKey, // 其子项
  _Reserved_  DWORD ulOptions,  // 保留位，无用，请无视
  _In_        REGSAM samDesired,// 打开权限
  _Out_       PHKEY phkResult   // 返回打开的句柄
);
```

</pre>
<h2>参数</h2>
参数一 <span style="color:blue;">hKey</span> <span style="color:grey;">(输入参数)</span>
可以传入已存在的注册表句柄（HKEY类型），也可以传入默认存在的项如：<span style="color:orange;">HKEY_CLASSES_ROOT</span>、<span style="color:orange;">HKEY_CURRENT_USER</span>、<span style="color:orange;">HKEY_LOCAL_MACHINE</span>、<span style="color:orange;">HKEY_USERS</span>、<span style="color:orange;">HKEY_CURRENT_CONFIG</span>

参数二 <span style="color:blue;">lpSubKey</span> <span style="color:grey;">(输入参数、可选)</span>

子项字符串，可不填。如果有填写的话，那么久相当于打开 "hKeylpSubKey" (参数一与参数二拼接起来) 的注册表项。

参数三 <span style="color:blue;">ulOptions</span> <span style="color:grey;">(保留参数)</span>

保留参数，必须填 0。

参数四 <span style="color:blue;">samDesired</span> <span style="color:grey;">(输入参数)</span>

打开的注册表项句柄的权限。常见如下：
<table>
<tbody>
<tr>
<th>权限名</th>
<th>描述</th>
</tr>
<tr>
<td><span style="color:violet;">KEY_READ</span> <span style="color:blue;">(0x20019)</span></td>
<td>读取权限</td>
</tr>
<tr>
<td><span style="color:violet;">KEY_WRITE</span> <span style="color:blue;">(0x20006)</span></td>
<td>写入权限</td>
</tr>
<tr>
<td><span style="color:violet;">KEY_SET_VALUE</span> <span style="color:blue;">(0x0002)</span></td>
<td>创建、删除或修改</td>
</tr>
<tr>
<td><span style="color:violet;">KEY_QUERY_VALUE</span> <span style="color:blue;">(0x0001)</span></td>
<td>查询值</td>
</tr>
<tr>
<td><span style="color:violet;">KEY_CREATE_LINK</span> <span style="color:blue;">(0x0020)</span></td>
<td>系统保留(无用)</td>
</tr>
<tr>
<td><span style="color:violet;">KEY_CREATE_SUB_KEY</span> <span style="color:blue;">(0x0004)</span></td>
<td>注册键和创建子键</td>
</tr>
<tr>
<td><span style="color:violet;">KEY_ENUMERATE_SUB_KEYS</span> <span style="color:blue;">(0x0008)</span></td>
<td>遍历子键</td>
</tr>
<tr>
<td><span style="color:violet;">KEY_EXECUTE</span> <span style="color:blue;">(0x20019)</span></td>
<td>相当于<span style="color:violet;">KEY_READ</span></td>
</tr>
<tr>
<td><span style="color:violet;">KEY_NOTIFY</span> <span style="color:blue;">(0x0010)</span></td>
</tr>
<tr>
<td><span style="color:violet;">KEY_WOW64_32KEY</span> <span style="color:blue;">(0x0200)</span></td>
</tr>
<tr>
<td><span style="color:violet;">KEY_WOW64_64KEY</span> <span style="color:blue;">(0x0100)</span></td>
</tr>
<tr>
<td><span style="color:violet;">KEY_ALL_ACCESS</span> <span style="color:blue;">(0xF003F)</span></td>
<td>所有权限</td>
</tr>
</tbody>
</table>
详细请参见 MSDN：<a href="http://msdn.microsoft.com/en-us/library/ms724878(v=vs.85).aspx" target="_blank" rel="noopener">注册表项的安全和访问权限</a>

参数五 <span style="color:blue;">phkResult</span> <span style="color:grey;">(输出参数)</span>

返回输出的句柄。
<h2>返回值</h2>
成功返回 ERROR_SUCCESS 即 0，失败则返回错误码。可以使用 <span style="color:blue;">FormatMessage</span> 函数读取相应错误码的信息。
<h1 id="RegCreateKey">RegCreateKey</h1>
创建注册表项，详见 <a href="http://msdn.microsoft.com/en-us/library/ms724842(v=vs.85).aspx" target="_blank" rel="noopener">RegCreateKey on MSDN</a>
<pre>

```c
LONG WINAPI RegCreateKey(
  _In_      HKEY hKey,          // 创建在哪个注册表项之下
  _In_opt_  LPCTSTR lpSubKey,   // 项名
  _Out_     PHKEY phkResult     // 返回创建的句柄
);
```

</pre>
<h2>参数</h2>
不赘述，不明的同学可以参见稍后的例子。
<h2>返回值</h2>
同 RegOpenKeyEx 的返回值描述。
<h1 id="创建注册表项实例">创建注册表项实例</h1>
<pre>

```c
#include &lt;windows.h&gt;
#include &lt;stdio.h&gt;

void showErrorText(DWORD error_num);

int main()
{
    HKEY hKey;
    HKEY subKey;
    DWORD result;
    char sname[] = "Write some thing as you like"; // 随便写点什么

    //打开注册表, HKEY_CURRENT_USERSoftware
    result = RegOpenKeyEx(
                 HKEY_CURRENT_USER, "Software", // 打开
                 0,              // 保留参数必须填 0
                 KEY_WRITE,      // 打开权限，写入
                 &amp;hKey           // 打开之后的句柄
             );

    if (result == ERROR_SUCCESS)
    {
        printf("open success!n");
    }
    else
    {
        printf("open failed!n");
        showErrorText(result);
    }

    // 添加注册表项, 即 HKEY_CURRENT_USERSoftwareAnywayCompany
    RegCreateKey(hKey, "AnywayCompany", &amp;subKey);

    // 设置 HKEY_CURRENT_USERSoftwareAnywayCompanyName 的值
    result = RegSetValueEx(
                 subKey,
                 "Name",         // Name字段
                 0,              // 保留参数必须填 0
                 REG_SZ,         // 键值类型为字符串
                 (const unsigned char *)sname, // 字符串首地址
                 sizeof(sname)   // 字符串长度
             );

    if (result == ERROR_SUCCESS)
    {
        printf("set success!n");
    }
    else
    {
        printf("set failed!n");
        showErrorText(result);
    }

    //关闭注册表:
    RegCloseKey(hKey);
    // 暂停
    system("pause");
    return 0;
}

/*
 * 根据错误码输出错误信息
 */
void showErrorText(DWORD error_num)
{
    char *msg = NULL;
    FormatMessage(
        FORMAT_MESSAGE_ALLOCATE_BUFFER | FORMAT_MESSAGE_FROM_SYSTEM | FORMAT_MESSAGE_IGNORE_INSERTS,
        NULL,
        error_num,
        MAKELANGID(LANG_NEUTRAL, SUBLANG_DEFAULT), // 使用默认语言
        (LPSTR)&amp;msg,
        0,
        NULL
    );

    printf("Error code %d: ", error_num);
    if (msg == NULL)
        printf("%sn", "Unknown error");
    else
        printf("%sn", msg);
}
```

</pre>
截图：

PS:打开 HKEY_CURRENT_USER 中的项来操作是不需要管理员权限的。
<h1 id="RegDeleteValue">RegDeleteValue</h1>
删除某个注册表项的值，更多信息详见 <a href="http://msdn.microsoft.com/en-us/library/ms724851(v=vs.85).aspx" target="_blank" rel="noopener">RegDeleteValue on MSDN</a>
<pre>

```c
LONG WINAPI RegDeleteValue(
  _In_      HKEY hKey,          // 要删除目标注册表项的主体
  _In_opt_  LPCTSTR lpValueName // 具体要删除的值
);
```

</pre>
<h1 id="删除注册表项值的实例">删除注册表项值的实例</h1>
<pre>

```c
#include &lt;windows.h&gt;
#include &lt;stdio.h&gt;

void showErrorText(DWORD error_num);

int main()
{
    HKEY hKey;
    HKEY subKey;
    DWORD result;
    char sname[] = "Write some thing as you like"; // 随便写点什么

    //打开注册表
    result = RegOpenKeyEx(
                 // 打开 HKEY_CURRENT_USERSoftwareAnywayCompany
                 HKEY_CURRENT_USER, "Software\AnywayCompany",
                 0,              // 保留参数必须填 0
                 KEY_WRITE,      // 打开权限，写入
                 &amp;hKey           // 打开之后的句柄
             );

    if (result == ERROR_SUCCESS)
    {
        printf("open success!n");
    }
    else
    {
        printf("open failed!n");
        showErrorText(result);
    }

    // 删除 HKEY_CURRENT_USERSoftwareAnywayCompany 下的 Name
    result = RegDeleteValue(hKey, "Name");

    if (result == ERROR_SUCCESS)
    {
        printf("delete success!n");
    }
    else
    {
        printf("delete failed!n");
        showErrorText(result);
    }

    //关闭注册表:
    RegCloseKey(hKey);
    // 暂停
    system("pause");
    return 0;
}

/*
 * 根据错误码输出错误信息
 */
void showErrorText(DWORD error_num)
{
    char *msg = NULL;
    FormatMessage(
        FORMAT_MESSAGE_ALLOCATE_BUFFER | FORMAT_MESSAGE_FROM_SYSTEM | FORMAT_MESSAGE_IGNORE_INSERTS,
        NULL,
        error_num,
        MAKELANGID(LANG_NEUTRAL, SUBLANG_DEFAULT), // 使用默认语言
        (LPSTR)&amp;msg,
        0,
        NULL
    );

    printf("Error code %d: ", error_num);
    if (msg == NULL)
        printf("%sn", "Unknown error");
    else
        printf("%sn", msg);
}
```

</pre>
<h1 id="RegDeleteKey">RegDeleteKey</h1>
删除注册表中的某个键， <a href="http://msdn.microsoft.com/en-us/library/ms724847(v=vs.85).aspx" target="_blank" rel="noopener">RegDeleteKey on MSDN</a>
<pre>

```c
LONG WINAPI RegDeleteKey(
  _In_  HKEY hKey,          // 要删除目标注册表项的主体
  _In_  LPCTSTR lpSubKey    // 具体要删除的键
);
```

</pre>
<h1 id="删除注册表项键的实例">删除注册表项键的实例</h1>
<pre>

```c
#include &lt;windows.h&gt;
#include &lt;stdio.h&gt;

void showErrorText(DWORD error_num);

int main()
{
    HKEY hKey;
    HKEY subKey;
    DWORD result;
    char sname[] = "Write some thing as you like"; // 随便写点什么

    //打开注册表
    result = RegOpenKeyEx(
                 // 打开 HKEY_CURRENT_USERSoftwareAnywayCompany
                 HKEY_CURRENT_USER, "Software",
                 0,              // 保留参数必须填 0
                 KEY_WRITE,      // 打开权限，写入
                 &amp;hKey           // 打开之后的句柄
             );

    if (result == ERROR_SUCCESS)
    {
        printf("open success!n");
    }
    else
    {
        printf("open failed!n");
        showErrorText(result);
    }

    // 删除 HKEY_CURRENT_USERSoftwareAnywayCompany
    result = RegDeleteKey(hKey, "AnywayCompany");

    if (result == ERROR_SUCCESS)
    {
        printf("delete success!n");
    }
    else
    {
        printf("delete failed!n");
        showErrorText(result);
    }

    //关闭注册表:
    RegCloseKey(hKey);
    // 暂停
    system("pause");
    return 0;
}

/*
 * 根据错误码输出错误信息
 */
void showErrorText(DWORD error_num)
{
    char *msg = NULL;
    FormatMessage(
        FORMAT_MESSAGE_ALLOCATE_BUFFER | FORMAT_MESSAGE_FROM_SYSTEM | FORMAT_MESSAGE_IGNORE_INSERTS,
        NULL,
        error_num,
        MAKELANGID(LANG_NEUTRAL, SUBLANG_DEFAULT), // 使用默认语言
        (LPSTR)&amp;msg,
        0,
        NULL
    );

    printf("Error code %d: ", error_num);
    if (msg == NULL)
        printf("%sn", "Unknown error");
    else
        printf("%sn", msg);
}
```

</pre>
<h1 id="列举某个注册表项之下的所有子项实例">列举某个注册表项之下的所有子项实例</h1>
内容有些复杂，不过平常都是直接 copy 这个 RegCloseKey 函数过去用，大家知道去哪里 copy 就行了。
<pre>

```c
// 出处：http://msdn.microsoft.com/en-us/library/ms724256(v=vs.85).aspx
// QueryKey - 列举目标注册表项之下关联的子项
//     hKey - Key whose subkeys and values are to be enumerated.

#include &lt;windows.h&gt;
#include &lt;stdio.h&gt;

#define MAX_KEY_LENGTH 255
#define MAX_VALUE_NAME 16383

void QueryKey(HKEY hKey)
{
    TCHAR    achKey[MAX_KEY_LENGTH];   // buffer for subkey name
    DWORD    cbName;                   // size of name string
    TCHAR    achClass[MAX_PATH] = TEXT("");  // buffer for class name
    DWORD    cchClassName = MAX_PATH;  // size of class string
    DWORD    cSubKeys = 0;             // number of subkeys
    DWORD    cbMaxSubKey;              // longest subkey size
    DWORD    cchMaxClass;              // longest class string
    DWORD    cValues;              // number of values for key
    DWORD    cchMaxValue;          // longest value name
    DWORD    cbMaxValueData;       // longest value data
    DWORD    cbSecurityDescriptor; // size of security descriptor
    FILETIME ftLastWriteTime;      // last write time

    DWORD i, retCode;

    TCHAR  achValue[MAX_VALUE_NAME];
    DWORD cchValue = MAX_VALUE_NAME;

    // Get the class name and the value count.
    retCode = RegQueryInfoKey(
                  hKey,                    // key handle
                  achClass,                // buffer for class name
                  &amp;cchClassName,           // size of class string
                  NULL,                    // reserved
                  &amp;cSubKeys,               // number of subkeys
                  &amp;cbMaxSubKey,            // longest subkey size
                  &amp;cchMaxClass,            // longest class string
                  &amp;cValues,                // number of values for this key
                  &amp;cchMaxValue,            // longest value name
                  &amp;cbMaxValueData,         // longest value data
                  &amp;cbSecurityDescriptor,   // security descriptor
                  &amp;ftLastWriteTime);       // last write time

    // Enumerate the subkeys, until RegEnumKeyEx fails.

    if (cSubKeys)
    {
        printf( "nNumber of subkeys: %dn", cSubKeys);

        for (i = 0; i &lt; cSubKeys; i++)
        {
            cbName = MAX_KEY_LENGTH;
            retCode = RegEnumKeyEx(hKey, i,
                                   achKey,
                                   &amp;cbName,
                                   NULL,
                                   NULL,
                                   NULL,
                                   &amp;ftLastWriteTime);
            if (retCode == ERROR_SUCCESS)
            {
                printf(TEXT("(%d) %sn"), i + 1, achKey);
            }
        }
    }

    // Enumerate the key values.

    if (cValues)
    {
        printf( "nNumber of values: %dn", cValues);

        for (i = 0, retCode = ERROR_SUCCESS; i &lt; cValues; i++)
        {
            cchValue = MAX_VALUE_NAME;
            achValue[0] = '\0';
            retCode = RegEnumValue(hKey, i,
                                   achValue,
                                   &amp;cchValue,
                                   NULL,
                                   NULL,
                                   NULL,
                                   NULL);

            if (retCode == ERROR_SUCCESS )
            {
                printf(TEXT("(%d) %sn"), i + 1, achValue);
            }
        }
    }
}

int main(void)
{
    HKEY hTestKey;

    if ( RegOpenKeyEx(
                // 打开 HKEY_CURRENT_USERSOFTWARE\Microsoft
                HKEY_CURRENT_USER, TEXT("SOFTWARE\Microsoft"),
                0,
                KEY_READ,
                &amp;hTestKey) == ERROR_SUCCESS
       )
    {
        // 如果打开成功, 则遍历其下的子项
        QueryKey(hTestKey);
    }

    RegCloseKey(hTestKey);

    system("pause");
}
```

</pre>
你可能感兴趣的：
<ul>
 	<li><a href="http://www.lellansin.com/%e6%9c%a8%e9%a9%ac%ef%bc%8c%e4%bd%a0%e5%a5%bd%ef%bc%81%ef%bc%88%e5%85%ab%ef%bc%89%e6%b3%a8%e5%86%8c%e8%a1%a8%e6%93%8d%e4%bd%9c.html" target="_blank" rel="noopener">注册表设置开机自启动</a></li>
 	<li><a href="/%e6%9c%a8%e9%a9%ac%ef%bc%8c%e4%bd%a0%e5%a5%bd%ef%bc%81%ef%bc%88%e5%85%ab%ef%bc%89%e6%b3%a8%e5%86%8c%e8%a1%a8%e6%93%8d%e4%bd%9c.html#how-to-update-file-open-program" target="_blank" rel="noopener">注册表修改文件默认打开方式</a></li>
</ul>
<h1><a href="/tutorials/windows-%E7%BC%96%E7%A8%8B%E4%B9%8B%E8%B7%AF" target="_blank" rel="noopener">文章索引</a></h1>
上一讲：<a href="/?p=1415" target="_blank" rel="noopener"> Windows API 教程（九） 网络编程</a>
