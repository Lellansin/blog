---
title: "C标准库 ctype.h （一） _Ctype转换表原理"
description: "简述 P.J.Plauger版本 C标准库 Ctype 中判断字符是否属于某个类型，主要是通过转换表来实现的。 以判断是否为小写字母为例 ctype.h 头文件 Ctype 转换表 调用过程 中间判断的过程其实很简单，首先islower 是个带参数宏 预处理之后，假设当前的c是'a'那么变成了..."
date: 2013-06-11T23:29:03+08:00
permalink: "/2013/06/11/c标准库-ctype-h-_ctype转换表原理/"
lang: "zh"
categories: ["C/C++"]
tags: ["ctype.h", "C标准库"]
wpId: 998
---

<h1>简述</h1>

P.J.Plauger版本 C标准库 Ctype 中判断字符是否属于某个类型，主要是通过转换表来实现的。

以判断是否为小写字母为例

<h2>ctype.h 头文件</h2>

```c
/* ctype.h */

#ifndef _CTYPE
#define _CTYPE

/* _Ctype 转换位 */
#define _XA	0x200	/* extra alphabetic */
#define _XS	0x100	/* extra space */
#define _BB	0x80	/* BEL, BS, etc. */
#define _CN	0x40	/* CR, FF, HT, NL, VT */
#define _DI	0x20	/* '0' - '9' */
#define _LO	0x10	/* 'a' - 'z' */
#define _PU	0x08	/* punctuation */
#define _SP	0x04	/* space */
#define _UP	0x02	/* 'A' - 'Z' */
#define _XD	0x01	/* '0' - '9', 'A' - 'F', 'a' - 'f' */

/* 声明外部的 _Ctype 转换表 */
extern const short *_Ctype;

/* 判断是否为小写字母的带参数宏 islower */
#define islower(c) (_Ctype[(int)(c)] & _LO)

// 其余省略 ...

#endif
```

<h2>_Ctype 转换表</h2>

```c
/* xctype.c _Ctype 转换表 -- ASCII 版 */
#include <limits.h>
#include <stdio.h>
#include "ctype.h"

#if EOF != -1 || UCHAR_MAX != 255
#error WRONG CTYPE table
#endif

/* 组合位 */ 
#define XDI (_DI|_XD)
#define XLO (_LO|_XD)
#define XUP (_UP|_XD)

/* 转换表 */
static const short ctype_tab[257] = { 0, /* EOF */
	_BB, _BB, _BB, _BB, _BB, _BB, _BB, _BB,
	_BB, _CN, _CN, _CN, _CN, _CN, _BB, _BB,
	_BB, _BB, _BB, _BB, _BB, _BB, _BB, _BB,
	_BB, _BB, _BB, _BB, _BB, _BB, _BB, _BB,
	_SP, _PU, _PU, _PU, _PU, _PU, _PU, _PU,
	_PU, _PU, _PU, _PU, _PU, _PU, _PU, _PU,
	XDI, XDI, XDI, XDI, XDI, XDI, XDI, XDI,
	XDI, XDI, _PU, _PU, _PU, _PU, _PU, _PU,
	_PU, XUP, XUP, XUP, XUP, XUP, XUP, _UP,
	_UP, _UP, _UP, _UP, _UP, _UP, _UP, _UP,
	_UP, _UP, _UP, _UP, _UP, _UP, _UP, _UP,
	_UP, _UP, _UP, _PU, _PU, _PU, _PU, _PU,
	_PU, XLO, XLO, XLO, XLO, XLO, XLO, _LO,
	_LO, _LO, _LO, _LO, _LO, _LO, _LO, _LO,
	_LO, _LO, _LO, _LO, _LO, _LO, _LO, _LO,
	_LO, _LO, _LO, _PU, _PU, _PU, _PU, _BB,
};

const short *_Ctype = &ctype_tab[1];
```

<h2>调用过程</h2>

```c
#include <stdio.h>
#include "ctype.h"

void test(char c)
{
	if( islower(c) != 0 )
		printf("%c 是小写字母n", c);
	else
		printf("%c 不是小写字母n", c);
}

int main()
{
	int i;
	// 遍历ASCII码表128个字符判断是否为小写字母
	for(i=0; i<128; i++)
	{
		test(i);
	}
	return 0;
}
```

中间判断的过程其实很简单，首先islower 是个带参数宏

预处理之后，假设当前的c是'a'那么变成了：

```c
(_Ctype[(int)('a')] & _LO)
```

字符'a'的值为97所以接下来便是：

```c
(_Ctype[97] & _LO)
```

_Ctype[97]的转换宏是 _LO 大家可以对找下方的 _Ctype 转换表, _LO 的值又是 0x10，所以最后是：

```c
(_LO & _LO)   ---->    0x10 & 0x10    ---->    1    当前字符为小写字母
```

&amp; 运算就不说了，详细请百度“按位与”

结果就不放上来了，大家自行实验。

	table td, th{<br />
		text-align: center;<br />
	}<br />
	.bb{ color:yellow; }<br />
	.cn{ color:green; }<br />
	.di{ color:blue; }<br />
	.lo{ color:red; }<br />
	.pu{ color:orange; }<br />
	/*.sp{ color:; }*/<br />
	.up{ color:#F076BF; }<br />
	.xd{ color:skyblue; }

<h1>_Ctype 转换位</h1>

<table>
<tr><th>转表宏</th><th>二进制</th><th>十进制</th><th>十六进制</th><th>对应字符</th></tr>
<tr><td><font color="violet">_BB</font></td><td>1000 0000</td><td>128</td><td>0x80</td><td>BEL, BS, etc.</td></tr>
<tr><td><font color="violet">_CN</font></td><td>0100 0000</td><td>64</td><td>0x40</td><td>CR, FF, HT, NL, VT</td></tr>
<tr><td><font color="violet">_DI</font></td><td>0010 0000</td><td>32</td><td>0x20</td><td>'0' - '9'</td></tr>
<tr><td><font color="violet">_LO</font></td><td>0001 0000</td><td>16</td><td>0x10</td><td>'a' - 'z'</td></tr>
<tr><td><font color="violet">_PU</font></td><td>0000 1000</td><td>8</td><td>0x08</td><td>标点符号</td></tr>
<tr><td><font color="violet">_SP</font></td><td>0000 0100</td><td>4</td><td>0x04</td><td>空格</td></tr>
<tr><td><font color="violet">_UP</font></td><td>0000 0010</td><td>2</td><td>0x02</td><td>'A' - 'Z'</td></tr>
<tr><td><font color="violet">_XD</font></td><td>0000 0001</td><td>1</td><td>0x01</td><td>'0' - '9', 'A' - 'F', 'a' - 'f'</td></tr>
</table>

通过按位与上对应的宏，就可以检查该字符在转换表中对应的转表宏，二者按位与：<br />
如与上 <font color="violet">_LO</font> 其值为 0001 0000，计算的时候，0与上任何数均为0，对应位全部被清零<br />
仅保留第5位（1与上1为1，1与上0为0），所以如果只有两种结果，一个是第5位为真（16）或者为假即为0

<h1>_Ctype 转换表</h1>

<table>
<tr><th>二进制</th><th>十进制</th><th>十六进制</th><th>转表宏</th><th>二进制</th><th>十进制</th><th>十六进制</th><th>ASCII值</th></tr>
<tr><td>0000 0000</td><td>0</td><td>0x00</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>空字符（Null）</td></tr>
<tr><td>0000 0001</td><td>1</td><td>0x01</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>标题开始</td></tr>
<tr><td>0000 0010</td><td>2</td><td>0x02</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>本文开始</td></tr>
<tr><td>0000 0011</td><td>3</td><td>0x03</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>本文结束</td></tr>
<tr><td>0000 0100</td><td>4</td><td>0x04</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>传输结束</td></tr>
<tr><td>0000 0101</td><td>5</td><td>0x05</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>请求</td></tr>
<tr><td>0000 0110</td><td>6</td><td>0x06</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>确认回应</td></tr>
<tr><td>0000 0111</td><td>7</td><td>0x07</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>响铃</td></tr>
<tr><td>0000 1000</td><td>8</td><td>0x08</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>退格</td></tr>
<tr><td>0000 1001</td><td>9</td><td>0x09</td><td><font class="cn">_CN</font></td><td>0<font class="cn">1</font>00 0000</td><td>64</td><td>0x40</td><td>水平定位符号</td></tr>
<tr><td>0000 1010</td><td>10</td><td>0x0A</td><td><font class="cn">_CN</font></td><td>0<font class="cn">1</font>00 0000</td><td>64</td><td>0x40</td><td>换行键</td></tr>
<tr><td>0000 1011</td><td>11</td><td>0x0B</td><td><font class="cn">_CN</font></td><td>0<font class="cn">1</font>00 0000</td><td>64</td><td>0x40</td><td>垂直定位符号</td></tr>
<tr><td>0000 1100</td><td>12</td><td>0x0C</td><td><font class="cn">_CN</font></td><td>0<font class="cn">1</font>00 0000</td><td>64</td><td>0x40</td><td>换页键</td></tr>
<tr><td>0000 1101</td><td>13</td><td>0x0D</td><td><font class="cn">_CN</font></td><td>0<font class="cn">1</font>00 0000</td><td>64</td><td>0x40</td><td>Enter键</td></tr>
<tr><td>0000 1110</td><td>14</td><td>0x0E</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>取消变换（Shift out）</td></tr>
<tr><td>0000 1111</td><td>15</td><td>0x0F</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>启用变换（Shift in）</td></tr>
<tr><td>0001 0000</td><td>16</td><td>0x10</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>跳出数据通讯</td></tr>
<tr><td>0001 0001</td><td>17</td><td>0x11</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>设备控制一（XON 激活软件速度控制）</td></tr>
<tr><td>0001 0010</td><td>18</td><td>0x12</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>设备控制二</td></tr>
<tr><td>0001 0011</td><td>19</td><td>0x13</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>设备控制三（XOFF 停用软件速度控制）</td></tr>
<tr><td>0001 0100</td><td>20</td><td>0x14</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>设备控制四</td></tr>
<tr><td>0001 0101</td><td>21</td><td>0x15</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>确认失败回应</td></tr>
<tr><td>0001 0110</td><td>22</td><td>0x16</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>同步用暂停</td></tr>
<tr><td>0001 0111</td><td>23</td><td>0x17</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>区块传输结束</td></tr>
<tr><td>0001 1000</td><td>24</td><td>0x18</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>取消</td></tr>
<tr><td>0001 1001</td><td>25</td><td>0x19</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>连接介质中断</td></tr>
<tr><td>0001 1010</td><td>26</td><td>0x1A</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>替换</td></tr>
<tr><td>0001 1011</td><td>27</td><td>0x1B</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>退出键</td></tr>
<tr><td>0001 1100</td><td>28</td><td>0x1C</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>文件分区符</td></tr>
<tr><td>0001 1101</td><td>29</td><td>0x1D</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>组群分隔符</td></tr>
<tr><td>0001 1110</td><td>30</td><td>0x1E</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>记录分隔符</td></tr>
<tr><td>0001 1111</td><td>31</td><td>0x1F</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>单元分隔符</td></tr>
<tr><td>0010 0000</td><td>32</td><td>0x20</td><td><font color="violet">_SP</font></td><td>0000 0100</td><td>4</td><td>0x04</td><td>（空格，␠）</td></tr>
<tr><td>0010 0001</td><td>33</td><td>0x21</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>!</td></tr>
<tr><td>0010 0010</td><td>34</td><td>0x22</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>"</td></tr>
<tr><td>0010 0011</td><td>35</td><td>0x23</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>#</td></tr>
<tr><td>0010 0100</td><td>36</td><td>0x24</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>$</td></tr>
<tr><td>0010 0101</td><td>37</td><td>0x25</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>%</td></tr>
<tr><td>0010 0110</td><td>38</td><td>0x26</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>&amp;</td></tr>
<tr><td>0010 0111</td><td>39</td><td>0x27</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>'</td></tr>
<tr><td>0010 1000</td><td>40</td><td>0x28</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>(</td></tr>
<tr><td>0010 1001</td><td>41</td><td>0x29</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>)</td></tr>
<tr><td>0010 1010</td><td>42</td><td>0x2A</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>*</td></tr>
<tr><td>0010 1011</td><td>43</td><td>0x2B</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>+</td></tr>
<tr><td>0010 1100</td><td>44</td><td>0x2C</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>,</td></tr>
<tr><td>0010 1101</td><td>45</td><td>0x2D</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>-</td></tr>
<tr><td>0010 1110</td><td>46</td><td>0x2E</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>.</td></tr>
<tr><td>0010 1111</td><td>47</td><td>0x2F</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>/</td></tr>
<tr><td>0011 0000</td><td>48</td><td>0x30</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>0</td></tr>
<tr><td>0011 0001</td><td>49</td><td>0x31</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>1</td></tr>
<tr><td>0011 0010</td><td>50</td><td>0x32</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>2</td></tr>
<tr><td>0011 0011</td><td>51</td><td>0x33</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>3</td></tr>
<tr><td>0011 0100</td><td>52</td><td>0x34</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>4</td></tr>
<tr><td>0011 0101</td><td>53</td><td>0x35</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>5</td></tr>
<tr><td>0011 0110</td><td>54</td><td>0x36</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>6</td></tr>
<tr><td>0011 0111</td><td>55</td><td>0x37</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>7</td></tr>
<tr><td>0011 1000</td><td>56</td><td>0x38</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>8</td></tr>
<tr><td>0011 1001</td><td>57</td><td>0x39</td><td><font class="xd">X</font><font class="di">DI</font></td><td>00<font class="di">1</font>0 000<font class="xd">1</font></td><td>33</td><td>0x21</td><td>9</td></tr>
<tr><td>0011 1010</td><td>58</td><td>0x3A</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>:</td></tr>
<tr><td>0011 1011</td><td>59</td><td>0x3B</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>;</td></tr>
<tr><td>0011 1100</td><td>60</td><td>0x3C</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>&lt;</td></tr>
<tr><td>0011 1101</td><td>61</td><td>0x3D</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>=</td></tr>
<tr><td>0011 1110</td><td>62</td><td>0x3E</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>&gt;</td></tr>
<tr><td>0011 1111</td><td>63</td><td>0x3F</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>?</td></tr>
<tr><td>0100 0000</td><td>64</td><td>0x40</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>@</td></tr>
<tr><td>0100 0001</td><td>65</td><td>0x41</td><td><font class="xd">X</font><font class="up">UP</font></td><td>0000 00<font class="up">1</font><font class="xd">1</font></td><td>3</td><td>0x03</td><td>A</td></tr>
<tr><td>0100 0010</td><td>66</td><td>0x42</td><td><font class="xd">X</font><font class="up">UP</font></td><td>0000 00<font class="up">1</font><font class="xd">1</font></td><td>3</td><td>0x03</td><td>B</td></tr>
<tr><td>0100 0011</td><td>67</td><td>0x43</td><td><font class="xd">X</font><font class="up">UP</font></td><td>0000 00<font class="up">1</font><font class="xd">1</font></td><td>3</td><td>0x03</td><td>C</td></tr>
<tr><td>0100 0100</td><td>68</td><td>0x44</td><td><font class="xd">X</font><font class="up">UP</font></td><td>0000 00<font class="up">1</font><font class="xd">1</font></td><td>3</td><td>0x03</td><td>D</td></tr>
<tr><td>0100 0101</td><td>69</td><td>0x45</td><td><font class="xd">X</font><font class="up">UP</font></td><td>0000 00<font class="up">1</font><font class="xd">1</font></td><td>3</td><td>0x03</td><td>E</td></tr>
<tr><td>0100 0110</td><td>70</td><td>0x46</td><td><font class="xd">X</font><font class="up">UP</font></td><td>0000 00<font class="up">1</font><font class="xd">1</font></td><td>3</td><td>0x03</td><td>F</td></tr>
<tr><td>0100 0111</td><td>71</td><td>0x47</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>G</td></tr>
<tr><td>0100 1000</td><td>72</td><td>0x48</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>H</td></tr>
<tr><td>0100 1001</td><td>73</td><td>0x49</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>I</td></tr>
<tr><td>0100 1010</td><td>74</td><td>0x4A</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>J</td></tr>
<tr><td>0100 1011</td><td>75</td><td>0x4B</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>K</td></tr>
<tr><td>0100 1100</td><td>76</td><td>0x4C</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>L</td></tr>
<tr><td>0100 1101</td><td>77</td><td>0x4D</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>M</td></tr>
<tr><td>0100 1110</td><td>78</td><td>0x4E</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>N</td></tr>
<tr><td>0100 1111</td><td>79</td><td>0x4F</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>O</td></tr>
<tr><td>0101 0000</td><td>80</td><td>0x50</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>P</td></tr>
<tr><td>0101 0001</td><td>81</td><td>0x51</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>Q</td></tr>
<tr><td>0101 0010</td><td>82</td><td>0x52</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>R</td></tr>
<tr><td>0101 0011</td><td>83</td><td>0x53</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>S</td></tr>
<tr><td>0101 0100</td><td>84</td><td>0x54</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>T</td></tr>
<tr><td>0101 0101</td><td>85</td><td>0x55</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>U</td></tr>
<tr><td>0101 0110</td><td>86</td><td>0x56</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>V</td></tr>
<tr><td>0101 0111</td><td>87</td><td>0x57</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>W</td></tr>
<tr><td>0101 1000</td><td>88</td><td>0x58</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>X</td></tr>
<tr><td>0101 1001</td><td>89</td><td>0x59</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>Y</td></tr>
<tr><td>0101 1010</td><td>90</td><td>0x5A</td><td><font class="up">_UP</font></td><td>0000 00<font class="up">1</font>0</td><td>2</td><td>0x02</td><td>Z</td></tr>
<tr><td>0101 1011</td><td>91</td><td>0x5B</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>[</td></tr>
<tr><td>0101 1100</td><td>92</td><td>0x5C</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td></td></tr>
<tr><td>0101 1101</td><td>93</td><td>0x5D</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>]</td></tr>
<tr><td>0101 1110</td><td>94</td><td>0x5E</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>^</td></tr>
<tr><td>0101 1111</td><td>95</td><td>0x5F</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>_</td></tr>
<tr><td>0110 0000</td><td>96</td><td>0x60</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>`</td></tr>
<tr><td>0110 0001</td><td>97</td><td>0x61</td><td><font class="xd">X</font><font class="lo">LO</font></td><td>000<font class="lo">1</font> 000<font class="xd">1</font></td><td>17</td><td>0x11</td><td>a</td></tr>
<tr><td>0110 0010</td><td>98</td><td>0x62</td><td><font class="xd">X</font><font class="lo">LO</font></td><td>000<font class="lo">1</font> 000<font class="xd">1</font></td><td>17</td><td>0x11</td><td>b</td></tr>
<tr><td>0110 0011</td><td>99</td><td>0x63</td><td><font class="xd">X</font><font class="lo">LO</font></td><td>000<font class="lo">1</font> 000<font class="xd">1</font></td><td>17</td><td>0x11</td><td>c</td></tr>
<tr><td>0110 0100</td><td>100</td><td>0x64</td><td><font class="xd">X</font><font class="lo">LO</font></td><td>000<font class="lo">1</font> 000<font class="xd">1</font></td><td>17</td><td>0x11</td><td>d</td></tr>
<tr><td>0110 0101</td><td>101</td><td>0x65</td><td><font class="xd">X</font><font class="lo">LO</font></td><td>000<font class="lo">1</font> 000<font class="xd">1</font></td><td>17</td><td>0x11</td><td>e</td></tr>
<tr><td>0110 0110</td><td>102</td><td>0x66</td><td><font class="xd">X</font><font class="lo">LO</font></td><td>000<font class="lo">1</font> 000<font class="xd">1</font></td><td>17</td><td>0x11</td><td>f</td></tr>
<tr><td>0110 0111</td><td>103</td><td>0x67</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>g</td></tr>
<tr><td>0110 1000</td><td>104</td><td>0x68</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>h</td></tr>
<tr><td>0110 1001</td><td>105</td><td>0x69</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>i</td></tr>
<tr><td>0110 1010</td><td>106</td><td>0x6A</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>j</td></tr>
<tr><td>0110 1011</td><td>107</td><td>0x6B</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>k</td></tr>
<tr><td>0110 1100</td><td>108</td><td>0x6C</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>l</td></tr>
<tr><td>0110 1101</td><td>109</td><td>0x6D</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>m</td></tr>
<tr><td>0110 1110</td><td>110</td><td>0x6E</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>n</td></tr>
<tr><td>0110 1111</td><td>111</td><td>0x6F</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>o</td></tr>
<tr><td>0111 0000</td><td>112</td><td>0x70</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>p</td></tr>
<tr><td>0111 0001</td><td>113</td><td>0x71</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>q</td></tr>
<tr><td>0111 0010</td><td>114</td><td>0x72</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>r</td></tr>
<tr><td>0111 0011</td><td>115</td><td>0x73</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>s</td></tr>
<tr><td>0111 0100</td><td>116</td><td>0x74</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>t</td></tr>
<tr><td>0111 0101</td><td>117</td><td>0x75</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>u</td></tr>
<tr><td>0111 0110</td><td>118</td><td>0x76</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>v</td></tr>
<tr><td>0111 0111</td><td>119</td><td>0x77</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>w</td></tr>
<tr><td>0111 1000</td><td>120</td><td>0x78</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>x</td></tr>
<tr><td>0111 1001</td><td>121</td><td>0x79</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>y</td></tr>
<tr><td>0111 1010</td><td>122</td><td>0x7A</td><td><font class="lo">_LO</font></td><td>000<font class="lo">1</font> 0000</td><td>16</td><td>0x10</td><td>z</td></tr>
<tr><td>0111 1011</td><td>123</td><td>0x7B</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>{</td></tr>
<tr><td>0111 1100</td><td>124</td><td>0x7C</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>|</td></tr>
<tr><td>0111 1101</td><td>125</td><td>0x7D</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>}</td></tr>
<tr><td>0111 1110</td><td>126</td><td>0x7E</td><td><font class="pu">_PU</font></td><td>0000 <font class="pu">1</font>000</td><td>8</td><td>0x08</td><td>~</td></tr>
<tr><td>0111 1111</td><td>127</td><td>0x7F</td><td><font class="bb">_BB</font></td><td><font class="bb">1</font>000 0000</td><td>128</td><td>0x80</td><td>删除</td></tr>
</table>
