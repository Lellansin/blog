---
title: "Node.js 如何同步读取用户的输入"
description: "目前在 Node.js 中获取用户输入的方法主要是内置模块 readline 提供的方法。例如："
date: 2019-12-08T10:00:00+08:00
permalink: "/2019/12/08/nodejs-read-user-input-synchronously/"
lang: "zh"
categories: ["NodeJS"]
tags: ["Node.js", "CLI", "stdio"]
---

> 本文整理自微信公众号「Node地下铁」：[微信原文](https://mp.weixin.qq.com/s/NeW64N2FlBhfsctfCf0SbQ)。

目前在 Node.js 中获取用户输入的方法主要是内置模块 readline 提供的方法。例如：

```typescript
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('What\'s your name? ', () => {
  console.log(`Your name: ${name}`);
  rl.close();
});
```

输出效果：

```properties
What's your name? Alan
Your name: Alan
```

这种方式是 Node.js 的标准使用方式。我们当然可以使用 promise/async 等方式来包装这个异步的获取用户输入的方法。不过今天我们一起来看一下如何通过同步的方法来获取用户的输入。

首先用户的输入主要来自于标准输入输出流（stdio, Standard Input and Output）的标准输入流（stdin, Standard input）。也就是类 unix 常用的 0 1 2 这三个 fd 中的 0 这个 fd（文件描述符）。

在 Node.js 支持的内置模块 fs 中提供了通过 fd 来访问文件的方法（不过一般我们都不怎么用 :D），我们首先来看看使用 fd 来访问文件的例子：

```javascript
const fs = require('fs');

// 通过 API 获取对应文件的文件描述符
const fd = fs.openSync('1.txt', 'w+'); // 拿到 1.txt 的文件描述符，支持读 & 写操作
console.log('fd', fd)

// 像该文件写入一些数据
const writeBytes = fs.writeSync(fd, 'Hello world');
console.log('writed', writeBytes, 'bytes')

// 将该文件内的数据读取到 buffer 变量中
const buffer = Buffer.alloc(writeBytes)
const readBytes = fs.readSync(fd, buffer, 0, writeBytes, 0)
console.log('read', readBytes, 'bytes')
console.log('text [%s]', buffer.toString())
```

输出结果

```properties
fd 20
writed 11 bytes
read 11 bytes
text [Hello world]
```

通过这个例子，大家可以发现我们常用的 fs.writeFile 和 fs.readFile 类型的 API 其实是封装了 fd 的这个过程。实际上的文件读写，都需要获取对应文件的 fd 才能继续操作。

而标准的输入输出流本质上也是文件可以接受读写。所以我们只要拿到标准输入流的 fd，就可以获取用户输入，如果是异步的 read 那么效果跟 readline 是一样的，而同步的获取用户的输入，只需要使用 Node.js 提供的 Sync （同步）的读取方法即可。

```javascript
const fs = require('fs');

// 获取 *nix 系统上输入流的 fd
const fd = fs.openSync('/dev/stdin', 'rs');

// 设置缓冲 buffer, 并设置缓冲区大小
const BUFSIZE = 256;
const buf = Buffer.alloc(BUFSIZE);

// 直接输出一个内容到输出流
fs.writeSync(process.stdout.fd, 'input> ');

// 从输入流读取 256 字节的内容到 buffer 变量
const bytesRead = fs.readSync(fd, buf, 0, BUFSIZE);
console.log('length [%s], data: [%s]', 
  bytesRead,
  buf.toString()
);
```

执行效果

```apache
input> Alan
length [5], data: [Alan
]
```

**为什么不用 fs.readFileSync 来读取输入流？**

看到这里，有的同学可能会问，既然在 Mac 等设备上 stdin 就是 /dev/stdin 这个文件的话，为什么不直接使用 fs.readFileSync 来同步获取。

这里主要原因是 fs.readFile 这个方法是用来读取整个文件的，而不是像 fs.read 方法一样是一段一段读取的。于是 readFile 如果没有遇到文件的结尾（EOF）字符是不会停止的，所以使用 readFile 方法读取输入流需要用户在输入结束之后手动输入 EOF 字符，这个是很不友好的。

不过在某些场景下确实直接用 fs.readFileSync 效果不错，例如：

```javascript
// pipe.js
const fs = require('fs')

const text = fs.readFileSync('/dev/stdin');
console.log(text.toString())
```

然后执行：

```properties
> ps | node pipe.js
  PID TTY           TIME CMD
89479 ttys000    0:00.34 /bin/zsh -l
76462 ttys001    0:00.10 /Applications/iTerm.app/Contents/MacOS/iTerm2 --server login -fp lellansin
76464 ttys001    0:02.69 -zsh
77595 ttys002    0:00.12 /Applications/iTerm.app/Contents/MacOS/iTerm2 --server login -fp lellansin
77597 ttys002    0:01.06 -zsh
71871 ttys004    0:00.11 /Applications/iTerm.app/Contents/MacOS/iTerm2 --server login -fp lellansin
71873 ttys004    0:01.61 -zsh
82503 ttys006    0:00.08 /Applications/iTerm.app/Contents/MacOS/iTerm2 --server login -fp lellansin
82505 ttys006    0:02.08 -zsh
16594 ttys008    0:00.00 node pipe.js
86640 ttys008    0:00.09 /Applications/iTerm.app/Contents/MacOS/iTerm2 --server login -fp lellansin
86642 ttys008    0:02.37 -zsh
```

可以发现，使用 \*nix 系统的管道命令可以把其他命令的结果作为输入流，在 Node.js 中直接使用 fs.readFile 来读取。

** windows 上有 /dev/stdin** **吗？**

**
**

没有，windows 的话，开发者可以直接使用 process.stdin.fd 来直接 fs.read。

**可以把 Buffer Size 设置的更大或者更小吗？**

可以的。在 fs.read 的时候 buffer size 设置为 1，那么就是 1 个字符 1 个字符的读取用户的输入。效果类似 C 语言中的 getc 例如：

```javascript
const fs = require('fs');
const BUFSIZE = 1;
const buf = Buffer.alloc(BUFSIZE);
const fd = fs.openSync('/dev/stdin', 'rs');
fs.writeSync(process.stdout.fd, 'input> ');

let bytesRead = 0;
do {
  bytesRead = fs.readSync(fd, buf, 0, BUFSIZE);
  console.log('data: [%s]', buf.toString());
} while (bytesRead);
```

使用效果

```makefile
input> Alan
data: [A]
data: [l]
data: [a]
data: [n]
data: [
]
^C
```

更大的设置的话，无非是设置一个更大的缓冲区，一次读取的数据更多。这个具体视各位机器的内存来合理配置比较好。直接使用 fs.readFile 的话，会把整个文件的数据全都加载到它内部的缓冲 buffer 上，这个碰到很大文件可能直接把用户的内存吃完，比如某些几十个 G 的视频文件，笔者 8G 的小内存肯定是 hold 不住的。

碰到这种大一点的文件，除了使用文中的方法（一小块一小块的 read）之外，一般来说都是通过 fs.createFileStream 这样的方式创建一个 stream 来处理，更加符合 Node.js 传统。
