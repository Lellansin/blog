---
title: "Ubuntu WebQQ 桌面化"
description: "转自Ubuntu中文官方.. 桌面化webqq可实现将webqq最小化到通知区域并且来消息时提示 1.安装google chrome浏览器 2.安装alltray sudo apt-get install alltray 3.新建一个启动器，名称随便，命令为 \"/usr/bin/alltray..."
date: 2013-01-28T23:57:59+08:00
permalink: "/2013/01/28/ubuntu-webqq桌面化/"
lang: "zh"
categories: ["Linux"]
tags: ["ubuntu", "web QQ"]
wpId: 261
---

转自Ubuntu中文官方..

桌面化webqq可实现将webqq最小化到通知区域并且来消息时提示

1.安装google chrome浏览器

2.安装alltray sudo apt-get install alltray

3.新建一个启动器，名称随便，命令为 "/usr/bin/alltray" -t 5 -s /opt/google/chrome/google-chrome --app="http://web.qq.com"

4.若来消息不提示请参考会员wobu的文章 http://forum.ubuntu.org.cn/viewtopic.php?f=73&amp;t=257749&amp;start=0

&nbsp;

如何添加启动器

系统：Ubuntu 12.10 i386

1. 在/usr/share/applications目录下创建Webqq启动器配置文件

cd /usr/share/applications<br />
vim Webqq.desktop

2. Webqq.desktop并保存。简单的配置示例：

[Desktop Entry]<br />
Version=1.0<br />
Name=Webqq<br />
Exec="/usr/bin/alltray" -t 5 -s /opt/google/chrome/google-chrome --app="http://web.qq.com"<br />
Terminal=false<br />
Icon=/home/lellansin/Desktop/qq.png<br />
Type=Application<br />
Categories=Development

如何想要将图标放在桌面上，可直接将该webqq.desktop文件copy或者ln至桌面即可

<a href="http://www.lellansin.com/wp-content/uploads/2013/01/Screenshot-from-2013-01-28-233630.jpg"><img class="alignnone size-full wp-image-263" title="Screenshot from 2013-01-28 23:36:30" src="http://www.lellansin.com/wp-content/uploads/2013/01/Screenshot-from-2013-01-28-233630.jpg" alt="" width="1024" height="768" /></a>
