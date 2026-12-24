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
    <li><a title="Permalink to C标准库 string.h （一）复制函数与剪切函数" href="/c%e6%a0%87%e5%87%86%e5%ba%93-string-h-%ef%bc%88%e4%b8%80%ef%bc%89%e5%a4%8d%e5%88%b6%e5%87%bd%e6%95%b0%e4%b8%8e%e5%89%aa%e5%88%87%e5%87%bd%e6%95%b0.html" rel="bookmark">C标准库 string.h （一）复制函数与剪切函数</a></li>
    <li><a title="Permalink to C标准库 string.h （二）比较函数" href="/c%e6%a0%87%e5%87%86%e5%ba%93-string-h-%ef%bc%88%e4%ba%8c%ef%bc%89%e6%af%94%e8%be%83%e5%87%bd%e6%95%b0.html" rel="bookmark">C标准库 string.h （二）比较函数</a></li>
    <li><a title="Permalink to C标准库 string.h （三） 查找函数" href="/c%e6%a0%87%e5%87%86%e5%ba%93-string-h-%ef%bc%88%e4%b8%89%ef%bc%89-%e6%9f%a5%e6%89%be%e5%87%bd%e6%95%b0.html" rel="bookmark">C标准库 string.h （三） 查找函数</a></li>
    <li><a title="Permalink to C标准库 string.h （四） 其他函数" href="/c%e6%a0%87%e5%87%86%e5%ba%93-string-h-%ef%bc%88%e5%9b%9b%ef%bc%89-%e5%85%b6%e4%bb%96%e5%87%bd%e6%95%b0.html" rel="bookmark">C标准库 string.h （四） 其他函数</a></li>
</ul>

<h1>ctype.h</h1>

<ul>
    <li><a title="Permalink to C标准库 ctype.h （一） _Ctype转换表原理" href="/c%e6%a0%87%e5%87%86%e5%ba%93-ctype-h-_ctype%e8%bd%ac%e6%8d%a2%e8%a1%a8%e5%8e%9f%e7%90%86.html" rel="bookmark">C标准库 ctype.h （一） _Ctype转换表原理</a></li>
    <li><a title="Permalink to C标准库 ctype.h （二） 类型判断函数" href="/c%e6%a0%87%e5%87%86%e5%ba%93-ctype-h-%ef%bc%88%e4%ba%8c%ef%bc%89-%e7%b1%bb%e5%9e%8b%e5%88%a4%e6%96%ad%e5%87%bd%e6%95%b0.html" rel="bookmark">C标准库 ctype.h （二） 类型判断函数</a></li>
</ul>

<h1>函数目录</h1>

<h1>string.h</h1>

<h2>复制函数与剪切函数</h2>

<ul>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%80%EF%BC%89%E5%A4%8D%E5%88%B6%E5%87%BD%E6%95%B0%E4%B8%8E%E5%89%AA%E5%88%87%E5%87%BD%E6%95%B0.html#memcpy" target="_blank" rel="noopener">memcpy</a> 内存拷贝</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%80%EF%BC%89%E5%A4%8D%E5%88%B6%E5%87%BD%E6%95%B0%E4%B8%8E%E5%89%AA%E5%88%87%E5%87%BD%E6%95%B0.html#memmove" target="_blank" rel="noopener">memmove</a> 内存移动</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%80%EF%BC%89%E5%A4%8D%E5%88%B6%E5%87%BD%E6%95%B0%E4%B8%8E%E5%89%AA%E5%88%87%E5%87%BD%E6%95%B0.html#strcpy" target="_blank" rel="noopener">strcpy</a> 字符串拷贝</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%80%EF%BC%89%E5%A4%8D%E5%88%B6%E5%87%BD%E6%95%B0%E4%B8%8E%E5%89%AA%E5%88%87%E5%87%BD%E6%95%B0.html#strncpy" target="_blank" rel="noopener">strncpy</a> 字符串前N个字节拷贝</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%80%EF%BC%89%E5%A4%8D%E5%88%B6%E5%87%BD%E6%95%B0%E4%B8%8E%E5%89%AA%E5%88%87%E5%87%BD%E6%95%B0.html#strcat" target="_blank" rel="noopener">strcat</a> 字符串连接</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%80%EF%BC%89%E5%A4%8D%E5%88%B6%E5%87%BD%E6%95%B0%E4%B8%8E%E5%89%AA%E5%88%87%E5%87%BD%E6%95%B0.html#strncat" target="_blank" rel="noopener">strncat</a> 字符窜连接前N个字节</li>
</ul>

<h2>比较函数</h2>

<ul>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%BA%8C%EF%BC%89%E6%AF%94%E8%BE%83%E5%87%BD%E6%95%B0.html#strcmp" target="_blank" rel="noopener">strcmp</a> 两个字符串相比较</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%BA%8C%EF%BC%89%E6%AF%94%E8%BE%83%E5%87%BD%E6%95%B0.html#strncmp" target="_blank" rel="noopener">strncmp</a> 两个字符串的前N个字节相比较</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%BA%8C%EF%BC%89%E6%AF%94%E8%BE%83%E5%87%BD%E6%95%B0.html#memcmp" target="_blank" rel="noopener">memcmp</a> 两块内存的前N个字节相比较</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%BA%8C%EF%BC%89%E6%AF%94%E8%BE%83%E5%87%BD%E6%95%B0.html#strcoll_strxfrm" target="_blank" rel="noopener">strcoll 与 strxfrm</a> 引用的函数</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%BA%8C%EF%BC%89%E6%AF%94%E8%BE%83%E5%87%BD%E6%95%B0.html#strcoll" target="_blank" rel="noopener">strcoll</a> 确定两个以空字符结尾的字符串再指定区域下的词典顺序</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%BA%8C%EF%BC%89%E6%AF%94%E8%BE%83%E5%87%BD%E6%95%B0.html#strxfrm" target="_blank" rel="noopener">strxfrm</a> 将空字符结尾的字符串s2转换为s1处的一个（不重叠的）版本</li>
</ul>

<h2>查找函数</h2>

<ul>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%89%EF%BC%89-%E6%9F%A5%E6%89%BE%E5%87%BD%E6%95%B0.html#memchr" target="_blank" rel="noopener">memchr</a> 内存中查找</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%89%EF%BC%89-%E6%9F%A5%E6%89%BE%E5%87%BD%E6%95%B0.html#strchr" target="_blank" rel="noopener">strchr</a> 字符串中查找</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%89%EF%BC%89-%E6%9F%A5%E6%89%BE%E5%87%BD%E6%95%B0.html#strrchr" target="_blank" rel="noopener">strrchr</a> 字符串中反向查找</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%89%EF%BC%89-%E6%9F%A5%E6%89%BE%E5%87%BD%E6%95%B0.html#strstr" target="_blank" rel="noopener">strstr</a> 字符中查找字符串</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%89%EF%BC%89-%E6%9F%A5%E6%89%BE%E5%87%BD%E6%95%B0.html#strtok" target="_blank" rel="noopener">strtok</a> 根据标识（token）查找字符串</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%89%EF%BC%89-%E6%9F%A5%E6%89%BE%E5%87%BD%E6%95%B0.html#strspn" target="_blank" rel="noopener">strspn</a> 范围之内查找，返回下标</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%89%EF%BC%89-%E6%9F%A5%E6%89%BE%E5%87%BD%E6%95%B0.html#strcspn" target="_blank" rel="noopener">strcspn</a> 范围之外查找，返回下标</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E4%B8%89%EF%BC%89-%E6%9F%A5%E6%89%BE%E5%87%BD%E6%95%B0.html#strpbrk" target="_blank" rel="noopener">strpbrk</a> 同strcspn，返回指针</li>
</ul>

<h2>其他函数</h2>

<ul>
    <li><a href="http://www.lellansin.com/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E5%9B%9B%EF%BC%89-%E5%85%B6%E4%BB%96%E5%87%BD%E6%95%B0.html#memset" target="_blank" rel="noopener">memset</a> 设置某个范围内每字节的值</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E5%9B%9B%EF%BC%89-%E5%85%B6%E4%BB%96%E5%87%BD%E6%95%B0.html#strlen" target="_blank" rel="noopener">strlen</a> 获取字符串长度</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-string-h-%EF%BC%88%E5%9B%9B%EF%BC%89-%E5%85%B6%E4%BB%96%E5%87%BD%E6%95%B0.html#strerror" target="_blank" rel="noopener">strerror</a> 输出对应的错误信息</li>
    <li><a href="http://www.lellansin.com/c-%E5%AD%97%E7%AC%A6%E4%B8%B2%E6%9B%BF%E6%8D%A2.html" target="_blank" rel="noopener">str_replace</a> 字符串替换 (自定义)</li>
</ul>

<h1>ctype.h</h1>

<ul>
    <li><a title="Permalink to C标准库 ctype.h _Ctype转换表原理" href="/c%e6%a0%87%e5%87%86%e5%ba%93-ctype-h-_ctype%e8%bd%ac%e6%8d%a2%e8%a1%a8%e5%8e%9f%e7%90%86.html" target="_blank" rel="bookmark noopener">_Ctype表</a> _Ctype转换表原理, 本库核心</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">isalpha</a> 是否为字母(alphabetic)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">isdigit</a> 是否为数字(digit)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">isalnum</a> 是否为字母或数字(alphanumeric )</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">iscntrl</a> 是否为控制字符(control character)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">isspace</a> 是否为空格(spacing)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">ispunct</a> 是否为标点符号(punctuation)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">islower</a> 是否为小写字母(lowercase)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">isupper</a> 是否为大写字母 (uppercase)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">isgraph</a> 是否为打印时可显示字符，不懂语言区域表现不同(graphic)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">isprint</a> 识别输出到打印机时可占据一个打印位置的字符(printable)</li>
    <li><a href="/c%E6%A0%87%E5%87%86%E5%BA%93-ctype-h-%EF%BC%88%E4%BA%8C%EF%BC%89-%E7%B1%BB%E5%9E%8B%E5%88%A4%E6%96%AD%E5%87%BD%E6%95%B0.html">isxdigit</a> 是否为数字的拓展版(hexadecimal)</li>
</ul>
