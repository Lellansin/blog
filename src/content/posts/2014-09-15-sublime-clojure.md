---
title: "Sublime Clojure 开发环境"
description: "安装 Java (在线包)： http://www.java.com/en/download/chrome.jsp?locale=en Java (离线包): http://www.java.com/en/download/windows offline.jsp 上 Clojure 官网下载解..."
date: 2014-09-15T14:53:39+08:00
permalink: "/2014/09/15/sublime-clojure-开发环境/"
lang: "zh"
categories: ["Clojure", "Tools"]
tags: []
wpId: 1942
---

安装 Java (在线包)： http://www.java.com/en/download/chrome.jsp?locale=en<br />
Java (离线包): http://www.java.com/en/download/windows_offline.jsp

上 Clojure 官网下载解释器: <a href="http://clojure.org/" target="_blank">http://clojure.org/</a><br />
直接下载地址: <a href="http://central.maven.org/maven2/org/clojure/clojure/1.6.0/clojure-1.6.0.zip" target="_blank">http://central.maven.org/maven2/org/clojure/clojure/1.6.0/clojure-1.6.0.zip</a>

下载好了之后找个地方解压, 然后在该目录新建一个 clj.bat 文件, 内容:

```text
@echo off
java -cp "当前解压目录/clojure-1.6.0.jar" clojure.main %1
```

请使用绝对路径, 然后将该路径加入系统 PATH (【我的电脑】右键属性-&gt;【高级系统设置】-&gt;【环境变量】-&gt;选择PATH-&gt;【编辑】-&gt;在最后加上该路径). 如果你的 sublime 是开着的, 记得重启以便 PATH 生效.<br />
好了之后, 打开找到 sublime 的 【Tools】-&gt;【Build System】-&gt;【New Build System】然后输入:

```text
{
    "shell_cmd": "clj $file"
}
```

好了, 完成了. 使用 Ctrl + B 看看效果:<br />
<a href="http://www.lellansin.com/wp-content/uploads/2014/09/clj-hello-world.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2014/09/clj-hello-world.jpg" alt="clj hello world" width="351" height="254" class="alignnone size-full wp-image-1943" /></a>
