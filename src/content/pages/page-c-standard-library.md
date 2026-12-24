---
title: "C标准库研究"
description: "I believe that seeing a realistic implementation of the Standard C library can help you better understand how to use it. -- P.J.Plauger 章节目录 string..."
date: 2013-06-06T14:17:47+08:00
permalink: "/tutorials/c-standard-library/"
lang: "zh"
wpId: 947
---

<div style="font-family:'Comic Sans MS';">
<div>I believe that seeing a realistic implementation of the Standard C library can help you better understand how to use it.</div>
<div style="text-align:right;margin-top:10px;">-- P.J.Plauger</div>
</div>

<h1>章节目录</h1>

<h1>string.h</h1>

<ul>
    <li><a title="Permalink to C标准库 string.h （一）复制函数与剪切函数" href="/2013/04/14/c标准库-string-h-（一）复制函数与剪切函数/" rel="bookmark">C标准库 string.h （一）复制函数与剪切函数</a></li>
    <li><a title="Permalink to C标准库 string.h （二）比较函数" href="/2013/05/03/c标准库-string-h-（二）比较函数/" rel="bookmark">C标准库 string.h （二）比较函数</a></li>
    <li><a title="Permalink to C标准库 string.h （三） 查找函数" href="/2013/06/06/c标准库-string-h-（三）-查找函数/" rel="bookmark">C标准库 string.h （三） 查找函数</a></li>
    <li><a title="Permalink to C标准库 string.h （四） 其他函数" href="/2013/06/11/c标准库-string-h-（四）-其他函数/" rel="bookmark">C标准库 string.h （四） 其他函数</a></li>
</ul>

<h1>ctype.h</h1>

<ul>
    <li><a title="Permalink to C标准库 ctype.h （一） _Ctype转换表原理" href="/2013/06/11/c标准库-ctype-h-_ctype转换表原理/" rel="bookmark">C标准库 ctype.h （一） _Ctype转换表原理</a></li>
    <li><a title="Permalink to C标准库 ctype.h （二） 类型判断函数" href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/" rel="bookmark">C标准库 ctype.h （二） 类型判断函数</a></li>
</ul>

<h1>函数目录</h1>

<h1>string.h</h1>

<h2>复制函数与剪切函数</h2>

<ul>
    <li><a href="/2013/04/14/c标准库-string-h-（一）复制函数与剪切函数/#memcpy" target="_blank" rel="noopener">memcpy</a> 内存拷贝</li>
    <li><a href="/2013/04/14/c标准库-string-h-（一）复制函数与剪切函数/#memmove" target="_blank" rel="noopener">memmove</a> 内存移动</li>
    <li><a href="/2013/04/14/c标准库-string-h-（一）复制函数与剪切函数/#strcpy" target="_blank" rel="noopener">strcpy</a> 字符串拷贝</li>
    <li><a href="/2013/04/14/c标准库-string-h-（一）复制函数与剪切函数/#strncpy" target="_blank" rel="noopener">strncpy</a> 字符串前N个字节拷贝</li>
    <li><a href="/2013/04/14/c标准库-string-h-（一）复制函数与剪切函数/#strcat" target="_blank" rel="noopener">strcat</a> 字符串连接</li>
    <li><a href="/2013/04/14/c标准库-string-h-（一）复制函数与剪切函数/#strncat" target="_blank" rel="noopener">strncat</a> 字符窜连接前N个字节</li>
</ul>

<h2>比较函数</h2>

<ul>
    <li><a href="/2013/05/03/c标准库-string-h-（二）比较函数/#strcmp" target="_blank" rel="noopener">strcmp</a> 两个字符串相比较</li>
    <li><a href="/2013/05/03/c标准库-string-h-（二）比较函数/#strncmp" target="_blank" rel="noopener">strncmp</a> 两个字符串的前N个字节相比较</li>
    <li><a href="/2013/05/03/c标准库-string-h-（二）比较函数/#memcmp" target="_blank" rel="noopener">memcmp</a> 两块内存的前N个字节相比较</li>
    <li><a href="/2013/05/03/c标准库-string-h-（二）比较函数/#strcoll_strxfrm" target="_blank" rel="noopener">strcoll 与 strxfrm</a> 引用的函数</li>
    <li><a href="/2013/05/03/c标准库-string-h-（二）比较函数/#strcoll" target="_blank" rel="noopener">strcoll</a> 确定两个以空字符结尾的字符串再指定区域下的词典顺序</li>
    <li><a href="/2013/05/03/c标准库-string-h-（二）比较函数/#strxfrm" target="_blank" rel="noopener">strxfrm</a> 将空字符结尾的字符串s2转换为s1处的一个（不重叠的）版本</li>
</ul>

<h2>查找函数</h2>

<ul>
    <li><a href="/2013/06/06/c标准库-string-h-（三）-查找函数/#memchr" target="_blank" rel="noopener">memchr</a> 内存中查找</li>
    <li><a href="/2013/06/06/c标准库-string-h-（三）-查找函数/#strchr" target="_blank" rel="noopener">strchr</a> 字符串中查找</li>
    <li><a href="/2013/06/06/c标准库-string-h-（三）-查找函数/#strrchr" target="_blank" rel="noopener">strrchr</a> 字符串中反向查找</li>
    <li><a href="/2013/06/06/c标准库-string-h-（三）-查找函数/#strstr" target="_blank" rel="noopener">strstr</a> 字符中查找字符串</li>
    <li><a href="/2013/06/06/c标准库-string-h-（三）-查找函数/#strtok" target="_blank" rel="noopener">strtok</a> 根据标识（token）查找字符串</li>
    <li><a href="/2013/06/06/c标准库-string-h-（三）-查找函数/#strspn" target="_blank" rel="noopener">strspn</a> 范围之内查找，返回下标</li>
    <li><a href="/2013/06/06/c标准库-string-h-（三）-查找函数/#strcspn" target="_blank" rel="noopener">strcspn</a> 范围之外查找，返回下标</li>
    <li><a href="/2013/06/06/c标准库-string-h-（三）-查找函数/#strpbrk" target="_blank" rel="noopener">strpbrk</a> 同strcspn，返回指针</li>
</ul>

<h2>其他函数</h2>

<ul>
    <li><a href="/2013/06/11/c标准库-string-h-（四）-其他函数/#memset" target="_blank" rel="noopener">memset</a> 设置某个范围内每字节的值</li>
    <li><a href="/2013/06/11/c标准库-string-h-（四）-其他函数/#strlen" target="_blank" rel="noopener">strlen</a> 获取字符串长度</li>
    <li><a href="/2013/06/11/c标准库-string-h-（四）-其他函数/#strerror" target="_blank" rel="noopener">strerror</a> 输出对应的错误信息</li>
    <li><a href="/2013/06/11/c-字符串替换/" target="_blank" rel="noopener">str_replace</a> 字符串替换 (自定义)</li>
</ul>

<h1>ctype.h</h1>

<ul>
    <li><a title="Permalink to C标准库 ctype.h _Ctype转换表原理" href="/2013/06/11/c标准库-ctype-h-_ctype转换表原理/" target="_blank" rel="bookmark noopener">_Ctype表</a> _Ctype转换表原理, 本库核心</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">isalpha</a> 是否为字母(alphabetic)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">isdigit</a> 是否为数字(digit)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">isalnum</a> 是否为字母或数字(alphanumeric )</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">iscntrl</a> 是否为控制字符(control character)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">isspace</a> 是否为空格(spacing)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">ispunct</a> 是否为标点符号(punctuation)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">islower</a> 是否为小写字母(lowercase)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">isupper</a> 是否为大写字母 (uppercase)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">isgraph</a> 是否为打印时可显示字符，不懂语言区域表现不同(graphic)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">isprint</a> 识别输出到打印机时可占据一个打印位置的字符(printable)</li>
    <li><a href="/2013/07/24/c标准库-ctype-h-（二）-类型判断函数/">isxdigit</a> 是否为数字的拓展版(hexadecimal)</li>
</ul>
