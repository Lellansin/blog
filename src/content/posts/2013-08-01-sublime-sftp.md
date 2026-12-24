---
title: "sublime sftp 快捷键"
description: "配置操作 配置 ftp 服务 Win/Linux: ctrl+alt+r+s OS X: ctrl+cmd+r+s 配置一个新的ftp服务 打开ftp服务 Win/Linux: ctrl+alt+r+b OS X: ctrl+cmd+r+b 列出已配置的ftp服务 修改ftp服务 Win/Li..."
date: 2013-08-01T16:58:59+08:00
permalink: "/2013/08/01/sublime-sftp-快捷键/"
lang: "zh"
categories: ["Tools"]
tags: []
wpId: 1213
---

<h1>配置操作</h1>

配置 ftp 服务<br />
　　Win/Linux: ctrl+alt+r+s<br />
　　OS X: ctrl+cmd+r+s<br />
　　配置一个新的ftp服务

打开ftp服务<br />
　　Win/Linux: ctrl+alt+r+b<br />
　　OS X: ctrl+cmd+r+b<br />
　　列出已配置的ftp服务

修改ftp服务<br />
　　Win/Linux: ctrl+alt+r+e<br />
　　OS X: ctrl+cmd+r+e

删除ftp服务<br />
　　Win/Linux: ctrl+alt+r+d<br />
　　OS X: ctrl+cmd+r+d

<h1>常用操作</h1>

打开远程目录<br />
　　Win/Linux: ctrl+alt+u+w<br />
　　OS X: ctrl+cmd+u+w<br />
　　用于切换远程目录，选中文件编辑文件，新建文件夹等等。（请不要在非当前ftp文件中使用该操作）

查看当前文件与远程文件的区别<br />
　　Win/Linux: ctrl+alt+u+i<br />
　　OS X: ctrl+cmd+u+i<br />
　　下载服务器上远程的文件到临时目录然后与本地的文件进行比较

显示 SFTP 面板<br />
　　Win/Linux: ctrl+alt+u+s<br />
　　OS X: ctrl+cmd+u+s<br />
　　显示 SFTP 的活动命令行

取消<br />
　　Win/Linux: ctrl+alt+u+x<br />
　　OS X: ctrl+cmd+u+x<br />
　　停止当前的操作 (连接, 上传或者下载) 

上传文件<br />
　　Win/Linux: ctrl+alt+u+f<br />
　　OS X: ctrl+cmd+u+f<br />
　　上传当前文件

上传已改变的文件<br />
　　Win/Linux: ctrl+alt+u+c<br />
　　OS X: ctrl+cmd+u+c<br />
　　根据你的VCS（SVN、Git或者Hg）的上一次提交，上传所有有改变或者新建的文件

上传打开的<br />
　　Win/Linux: ctrl+alt+u+n<br />
　　OS X: ctrl+cmd+u+n<br />
　　上传所有打开的文件（that are configured with an SFTP/FTP remote）

下载文件<br />
　　Win/Linux: ctrl+alt+u+o<br />
　　OS X: ctrl+cmd+u+o<br />
　　下载选中文件的远程版本同时覆盖本地文件 

上传文件夹<br />
　　Win/Linux: ctrl+alt+u+r<br />
　　OS X: ctrl+cmd+u+r<br />
　　Uploading the entire folder the current file is located in can be accomplished by pressing ctrl+alt+u+r on Windows and Linux, or ctrl+cmd+u+r on OS X. 

下载文件夹<br />
　　Win/Linux: ctrl+alt+u+e<br />
　　OS X: ctrl+cmd+u+e<br />
　　Download the entire folder 

Sync Local -&gt; Remote<br />
　　Win/Linux: ctrl+alt+u+y<br />
　　OS X: ctrl+cmd+u+y<br />
　　Compare file modification times and confirm actions before uploading the selected file or folder. This will also delete files off of the remote server that do not exist locally. 

Sync Remote -&gt; Local<br />
　　Win/Linux: ctrl+alt+u+d<br />
　　OS X: ctrl+cmd+u+d<br />
　　Compare file modification times and confirm actions before downloading the selected file or folder. This will also delete files off of the local machine that do not exist remotely. 

Sync Both Directions<br />
　　Win/Linux: ctrl+alt+u+b<br />
　　OS X: ctrl+cmd+u+b<br />
　　Compare file modification times and confirm actions before uploading/downloading the selected file or folder. This will never delete files, and will always perform the action that causes the newest file to be present in both locations. 

Monitor File<br />
　　Win/Linux: ctrl+alt+u+m<br />
　　OS X: ctrl+cmd+u+m<br />
　　Watch the file for modifications (from Sublime or other applications). When the file modification time changes, the file will be uploaded. This was designed to be used with programs such as LiveReload and CSS compliers. The file must remain open in Sublime to be monitored. Once it is closed, monitoring stops. 

原文链接：<a href="http://wbond.net/sublime_packages/sftp/usage#Key_Bindings_Both_Workflows" target="_blank">http://wbond.net/sublime_packages/sftp/usage#Key_Bindings_Both_Workflows</a>
