---
title: "wordpress 常见问题"
description: "登陆地址 事实上，如果仔细观察网站根目录也可以发现 wp-admin 这个文件夹，然后可以联想到这个地址： http://你的网站/wp-admin 上传文件没有权限 很有可能是用root账户上传或者解压的网站。这个时候网站运行时，是没有roo权限的，所以就没办法在root账户的文件夹下做修改..."
date: 2013-04-18T01:16:12+08:00
permalink: "/2013/04/18/wordpress-常见问题/"
lang: "zh"
categories: ["php"]
tags: ["wordpress"]
wpId: 446
---

<h1>登陆地址</h1>
事实上，如果仔细观察网站根目录也可以发现 wp-admin 这个文件夹，然后可以联想到这个地址：

http://你的网站/wp-admin

<h1>上传文件没有权限</h1>

很有可能是用root账户上传或者解压的网站。这个时候网站运行时，是没有roo权限的，所以就没办法在root账户的文件夹下做修改。

解决方案：<br />
到 wp-content 目录下新建 uploads 文件夹并且通过chmod设置其权限。如果775不行，就设置777

```bash
cd www.lellansin.com/wp-content/
mkdir uploads
chmod 775 uploads -R
```

<h1>插件安装</h1>

这里主要说下用 putty 怎么安装

首先我们要找到这个插件。那么博主这里建议大家用wp自带的插件搜索去找插件。（百度到名字之后也用这个自带的去搜）<br />
例如这里要安装SyntaxHighlighter Evolved这个代码高亮插件

首先通过左侧的 插件 -&gt; 安装插件 -&gt; 输入 SyntaxHighlighter Evolved 插件名 -&gt; 搜索插件

找到你要的那个,点详细信息,信息检查无误之后,通过右下角找到插件的下载页面，然后找到插件的下载地址（这样找到的一般都是正版的，没有被人改过的）

```bash
#切换到插件目录
cd ./www.lellansin.com/wp-content/plugins
#通过wget命令直接下载到当前目录
wget http://downloads.wordpress.org/plugin/syntaxhighlighter.zip
#通过 unzip 命令直接解压到当前插件目录下
unzip syntaxhighlighter.zip
```

接着刷新一下后台的插件列表就能看到新的插件了。<br />
如果是用ftp的话，就直接下载下来然后用ftp上传到plugins目录也是一样的。

<h1>如何插件安装主题？</h1>

噢，好吧，如果上面插件你看得懂那么这个也是一样的。只要把主题下载下来（不论是wget还是直接下载），只要把解压的文件弄到 wp-content/themes 目录下，然后后台刷新一下就可以了。

<h1>我只能上传图片吗？</h1>

当然不，你也可以上传任何类型的文件，找到后台左侧的 媒体-&gt; 添加 然后你就可以上传任何文件了。

<h1>SEO统计</h1>
添加诸如百度统计之类的SEO流浪统计工具。。。。待添加

<h1>博客备份</h1>
先简单说哈，整个网站拷贝下来，然后数据库导出一下就可以了。<br />
详细回头再说，博主先睡觉了。。
