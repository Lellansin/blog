---
title: "node.js Error: EBADF, write"
description: "最近工作写了个小项目，本以为能好好喝下茶，可是让人想掀桌的报错出现了。 WTF?! fs.js: 77? 这是要我去看内核源代码？好在项目还不大，拆拆更健康。花了半天的时间之后大概是清楚了。 首先是 Error 的名字 EBADF 其意义是 bad file descriptor 错误的文件描..."
date: 2015-05-19T19:58:38+08:00
permalink: "/2015/05/19/node-js-error-ebadf-write/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 2078
---

最近工作写了个小项目，本以为能好好喝下茶，可是让人想掀桌的报错出现了。

```text
fs.js:77
      throw err;  // Forgot a callback but don't know where? Use NODE_DEBUG=fs
            ^
Error: EBADF, write
    at Error (native)
```

WTF?! fs.js: 77? 这是要我去看内核源代码？好在项目还不大，拆拆更健康。花了半天的时间之后大概是清楚了。

首先是 Error 的名字 <font color="violet">EBADF</font> 其意义是 <font color="blue">bad file descriptor</font> 错误的文件描述符。<br />
而 <font color="violet">Error: EBADF</font>, <font color="orange">write</font> 表示往错误的文件描述符里面写数据了。

出现这个BUG的场景简而言之，是有一个 .on('data') 事件拿到数据往 fd 里面写，这个时候某个操作抛了 error 我在处理error 的时候 <font color="blue">close</font> 了这个 fd，而另外一边去还在触发 data 事件想往这个（已经被我 <font color="blue">close</font> 的）fd里面写数据。如下：

```javascript
// ...

var fd = fs.openSync(path, 'w');

test.on('data', function(data) {
	fs.write(fd, data);
});

test.on('end', function() {
	fs.close(fd);
});

// 在 end 之前 close 就会出现 Error: EBADF, write
setTimeout(function() {
	fs.close(fd);
}, 10);

// ...
```

解决方案：所以我们排查好出现 <font color="blue">fs.close</font> 关闭文件描述符的地方，确保 <font color="blue">close</font> 之后不会再有 <font color="blue">read/write</font> 。

<h1>Error: EBADF, close</h1>

另外附上在谷歌的过程中看到了另外一个类似的错误。这是当你为多种情况做 <font color="blue">fs.close(fd);</font> 的处理，然而不幸的是，多个情况被都触发， <font color="blue">fs.close(fd)</font> 调用了多遍，同样也会出现 <font color="violet">EBADF</font> 错误。这样就能出现：

```javascript
test.on('end', function() {
	fs.close(fd);
	fs.close(fd); // 多调用了一次就会出现
});
```

不友好的报错

```text
fs.js:77
      throw err;  // Forgot a callback but don't know where? Use NODE_DEBUG=fs
            ^
Error: EBADF, close
    at Error (native)
```

解决方案：依旧是排查 <font color="blue">fs.close</font>，只不过这次是要保证多种处理不会反复执行 <font color="blue">fs.close</font> ，或者你可以使用 try/catch 来无视它。

<h1>Error: EBADF, bad file descriptor</h1>

最后，当 fd 失效以后进行 <font color="blue">read</font> 操作的话，我还以为会出现 <font color="violet">Error: EBADF,</font> <font color="orange">read</font> 结果并没有。以下是尝试出现BUG的代码：

```javascript
// ...

fs.closeSync(fd);
fs.readSync(fd, new Buffer(1024), 0, 1024);

// ...
```

不过这个报错会友好很多，有将其调用栈打出来。

```text
fs.js:552
  var r = binding.read(fd, buffer, offset, length, position);
                  ^
Error: EBADF, bad file descriptor
    at Error (native)
    at Object.fs.readSync (fs.js:552:19)
    at command.<anonymous> (/Users/Lellansin/Documents/workspace/node/test-server/app/services/TestService.js:40:6)
    at command.emit (events.js:110:17)
    at ChildProcess.emit (events.js:129:20)
    at maybeClose (child_process.js:1015:16)
    at Socket.<anonymous> (child_process.js:1183:11)
    at Socket.emit (events.js:107:17)
    at Pipe.close (net.js:485:12)
```

解决方案：看错误栈去改代码就好了。。
