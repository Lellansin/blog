---
title: "centos 安装 vsftp"
description: "CentOS 下快速安装与配置 vsftpd FTP 服务笔记：yum 安装、服务启动、添加仅 FTP 登录账号与基础配置。"
date: 2013-08-04T23:23:47+08:00
permalink: "/2013/08/04/centos-安装-vsftp/"
lang: "zh"
categories: ["Linux", "Tools"]
tags: []
wpId: 1249
---

```bash
# 使用yum安装
yum -y install vsftpd
# 查看版本
rpm  -qa | grep vsftpd
# 启动服务
service vsftpd start

# 添加 ftp 账号
adduser -g ftp -s /sbin/nologin -d /home/wwwroot/lellansin.com lellansin
# 为账号设置密码
passwd lellansin
# 设置网站目录所有者（这样ftp账号才能有权限修改这上面的文件）
chown –R lellansin /home/wwwroot/lellansin.com
# 设置目录权限（根据各自需要设置吧）
chmod -R 765 /home/wwwroot/lellansin.com
```
