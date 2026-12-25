---
title: "Node.js Color 模块实现入门浅析"
description: "Node.js 中有不少常用的 Color 模块，例如 chalk、colors.js、cli-color 等，通过这些模块我们输出各种带颜色、方面区分或者更酷的日志以及 CLI 工具提示。那么今天带大家简单了解一下 Color 模块的实现。"
date: 2017-06-19T14:28:35+08:00
permalink: "/2017/06/19/nodejs-color-module-analysis/"
lang: "zh"
categories: ["NodeJS"]
tags: ["Node.js", "Color", "源码分析"]
---

> 本文迁移自[知乎专栏原文](https://zhuanlan.zhihu.com/p/27308276)。

Node.js 中有不少常用的 Color 模块，例如 [chalk](http://link.zhihu.com/?target=https%3A//github.com/chalk/chalk)、[colors.js](http://link.zhihu.com/?target=https%3A//github.com/Marak/colors.js)、[cli-color](http://link.zhihu.com/?target=https%3A//github.com/medikoo/cli-color) 等，通过这些模块我们输出各种带颜色、方面区分或者更酷的日志以及 CLI 工具提示。那么今天带大家简单了解一下 Color 模块的实现。

## **ANSI escape code**

与前端上对元素内的文字加上了 CSS 修饰一样。terminal 中输出的文字包含颜色也是因为文字的数据跟随了颜色描述的数据。而要了解 terminal 上的颜色，首先需要了解

[ANSI escape code](http://link.zhihu.com/?target=https%3A//en.wikipedia.org/wiki/ANSI_escape_code%23Colors_and_Styles)

。

颜色修饰数据对于 terminal 而言，是跟 "**\n**" 类似的让显示出现变化的一种转义字符。与常见的转义字符不同，修饰颜色字符（在大部分平台上）按照 [CSI codes](http://link.zhihu.com/?target=https%3A//en.wikipedia.org/wiki/ANSI_escape_code%23CSI_codes) 的格式以 "**ESC**" + "**\[**" 字符开头，形如：**ESC\[** + *<u>code1;code2;...;codeN</u>* + **m** 结束（其中的 code 即修饰颜色的数据）。例如：

```bash
echo -e "\033[31;42mhello"; # 控制字符[红色文字;绿色背景结束符号hello
echo -e "\033[0m";          # 重置颜色修饰
echo -e "\033[33mworld";    # 控制字符[黄色文字结束符号world
echo -e "\033[0m";          # 重置颜色修饰
```

各位用户（win除外）可以在 terminal 上尝试一下执行效果，或者使用 Node.js （包括win）运行以下代码试试：

```
console.log("\033[31;42mhello"); //  控制字符[红色文字;绿色背景结束符号hello
console.log("\033[0m");          //  重置颜色修饰
console.log("\033[33mworld");    //  控制字符[黄色文字结束符号world
console.log("\033[0m");          //  重置颜色修饰
```

执行效果：

<img src="/images/nodejs-color-module-analysis/img-01.jpg" />

注意：ESC 转义字符在 ASCII 码中十进制是 27，八进制是 033，十六进制是 0x1B。所以在 Node.js 中除了 **\033** 之外还可以写成 **\u001b** （严格模式强制）。

## **ANSI colors and styles**

ANSI 的标准中，特定的 code 表示特定的含义，对于 terminal 的颜色主要有三方面的定义。分别是样式、颜色、明亮度。

**样式**

常见的字体样式分别是（支持情况视 terminal 而定）：

<img src="/images/nodejs-color-module-analysis/img-02.png" />

**颜色 & 明亮**

code 30 - 37 为字体颜色，91 - 97 为字体颜色的明亮版。40 - 47 为背景色，100 - 107 为背景色的明亮版。terminal 的默认字体色 code 是 39，默认背景色是 49。

<img src="/images/nodejs-color-module-analysis/img-03.jpg" />

完整的 code 信息参见 [CSI codes](http://link.zhihu.com/?target=https%3A//en.wikipedia.org/wiki/ANSI_escape_code%23CSI_codes) 中的 SGR (Select Graphic Rendition) parameters。

## **Color** 模块实现

了解了 ANSI 编码中关于颜色部分的知识之后，在 Node.js 中实现一个颜色模块就很简单了。

首先我们可以明确一点，跟某段输出的内容加上颜色，其实要做的事情就是将该内容使用修饰颜色的数据包起来即可。例如输出一段绿底红字，相当于输出 “绿色背景红色文字修饰数据” + “输出文字” + “重置修饰”。其效果可以简单这样写：

```js
function getRedTextGreenBg(text) {
  return '\033[31;42m' + text + '\033[0m';
}

console.log(getRedTextGreenBg('hello world'));
```

如果了解 CSI codes 的规则就会发现，对于颜色数据 **ESC\[** + *<u>code1;code2;...;codeN</u>* + **m** 的写法其实和 **ESC\[** + *<u>code1</u>* + **m** + **ESC\[** + *<u>code2</u>* + **m** + ... + **ESC\[** + *<u>codeN</u>* + **m** 的效果是一样的，目前 Node.js 中大部分 Color 模块都是按照后者的情况来实现的。

完整一点的 styles 数据可以参考 [chalk](http://link.zhihu.com/?target=https%3A//github.com/chalk/chalk) 的 [ansi-styles](http://link.zhihu.com/?target=https%3A//github.com/chalk/ansi-styles/blob/master/index.js%23L20)。那么我这边换个简单的思路模仿 chalk 的调用方式来实现一版，供各位大佬围观：

```js
'use strict';

// 严格模式要用 unicode 的十六进制不能用八进制的 \033
const styles = {
  // style:    [ style code, reset code  ]
  'bold':      ['\u001b[1m', '\u001b[22m'],
  // ...
  'black':     ['\u001b[30m', '\u001b[39m'],
  'red':       ['\u001b[31m', '\u001b[39m'],
  'green':     ['\u001b[32m', '\u001b[39m'],
  'yellow':    ['\u001b[33m', '\u001b[39m'],
  // ...
  'bgBlack':   ['\u001b[40m', '\u001b[49m'],
  'bgRed':     ['\u001b[41m', '\u001b[49m'],
  'bgGreen':   ['\u001b[42m', '\u001b[49m'],
  'bgYellow':  ['\u001b[43m', '\u001b[49m'],
  // ...
};

const color = {};

Object.keys(styles).map((key) => 
  color[key] = (text) => 
    styles[key][0] + text + styles[key][1]);

console.log(
  color.bgGreen(color.red('hello,')) + 
  color.yellow(' world!'));
```

执行效果：

<img src="/images/nodejs-color-module-analysis/img-04.jpg" />
