---
title: "CentOS 升级 python2.7"
description: "CentOS 很多自带的Python版本是2.4.3，但是目前许多基于Python的应用软件要求的Python版本应要高于2.4（如iotop、nodejs等要求Python版本至少是2.6以上） 自此,python2.7安装后路径默认是在/usr/local/lib/python2.7 建立..."
date: 2013-07-26T14:46:01+08:00
permalink: "/2013/07/26/centos-升级-python2-7/"
lang: "zh"
categories: ["Linux", "Tools"]
tags: []
wpId: 1188
---

CentOS 很多自带的Python版本是2.4.3，但是目前许多基于Python的应用软件要求的Python版本应要高于2.4（如iotop、nodejs等要求Python版本至少是2.6以上）

```bash
wget -c http://www.python.org/ftp/python/2.7.3/Python-2.7.3.tar.bz2
tar jxvf Python-2.7.3.tar.bz2
cd Python-2.7.3
./configure 
make && make install
```

自此,python2.7安装后路径默认是在/usr/local/lib/python2.7

```bash
#查看Python版本：
/usr/local/bin/python2.7 -V
```

建立软连接，使系统默认的python指向python2.7

```bash
mv /usr/bin/python /usr/bin/python.bak
ln -s /usr/local/bin/python2.7 /usr/bin/python
#检验python指向是否成功
python -V  #查看默认python版本
```

由于yum是基于python2.4.3工作，这里要重新yum的调用

```bash
#vi /usr/bin/yum
```

将第一行显示的 "#/usr/bin/python" 修改为 "#/usr/bin/python2.4" 保存即可。
