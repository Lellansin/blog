---
title: "linux ifconfig"
description: "ifconfig 用于配置常驻内核的网络接口。它用于在引导成功时设定网络接口。此后，只在需要调试及系统调整时才使用。 如没有给出参数， ifconfig 显示当前有效接口的状态。如给定单个 接口 作为参数，它只显示给出的那个接口的状态；如果给出一个 -a 参数，它会显示所有接口的状态，包括那些..."
date: 2013-04-17T13:14:46+08:00
permalink: "/2013/04/17/linux-ifconfig/"
lang: "zh"
categories: ["Linux"]
tags: ["Linux 常用命令"]
wpId: 539
---

<h1>ifconfig</h1>

用于配置常驻内核的网络接口。它用于在引导成功时设定网络接口。此后，只在需要调试及系统调整时才使用。<br />
如没有给出参数， ifconfig 显示当前有效接口的状态。如给定单个 接口 作为参数，它只显示给出的那个接口的状态；如果给出一个 -a 参数，它会显示所有接口的状态，包括那些停用的接口。否则就对一个接口进行配置。

```bash
#直接显示本机默认网络配置状态
ifconfig
```

输出文字：

eth0      Link encap:Ethernet  HWaddr 08:64:21:06:22:10<br />
          inet addr:192.168.150.120  Bcast:192.168.150.255  Mask:255.255.255.0<br />
          inet6 addr: fe80::a64:21ff:fe06:2210/64 Scope:Link<br />
          UP BROADCAST RUNNING MULTICAST  MTU:1500  Metric:1<br />
          RX packets:505276 errors:0 dropped:0 overruns:0 frame:0<br />
          TX packets:170681 errors:0 dropped:0 overruns:0 carrier:0<br />
          collisions:0 txqueuelen:1000<br />
          RX bytes:673475836 (642.2 MiB)  TX bytes:108506805 (103.4 MiB)<br />
          Interrupt:67 Base address:0x2024

lo        Link encap:Local Loopback<br />
          inet addr:127.0.0.1  Mask:255.0.0.0<br />
          inet6 addr: ::1/128 Scope:Host<br />
          UP LOOPBACK RUNNING  MTU:16436  Metric:1<br />
          RX packets:4730 errors:0 dropped:0 overruns:0 frame:0<br />
          TX packets:4730 errors:0 dropped:0 overruns:0 carrier:0<br />
          collisions:0 txqueuelen:0<br />
          RX bytes:300080 (293.0 KiB)  TX bytes:300080 (293.0 KiB)

介绍：<br />
eth0 表示第一块网卡<br />
可以看到连接是以太网(Ethernet)<br />
HWaddr 网卡的物理地址(MAC地址）08:64:21:06:22:10<br />
inet addr 网卡的IP地址 192.168.150.120<br />
Bcast 广播地址 192.168.1.255<br />
Mask 掩码地址 255.255.255.0

lo 是表示主机的回坏地址，这个一般是用来测试一个网络程序，但又不想让局域网或外网的用户能够查看，只能在此台主机上运行和查看所用的网络接口。比如把 HTTPD服务器的指定到回坏地址，在浏览器输入 127.0.0.1 就能看到你所架WEB网站了。但只是您能看得到，局域网的其它主机或用户无从知道。

```bash
#直接显示本机默认网络配置状态
ifconfig
#所有网络接口的情况
ifconfig -a
#查看eth0 的状态
ifconfig eth0
#关闭eth0网卡
ifconfig eth0 down
#启用eth0网卡
ifconfig eth0 up
#修改本机上的eth0 地址为 192.168.1.12
ifconfig eth0 192.168.1.12
#同时设置掩码
ifconfig eth0 192.168.1.12 netmask 255.255.255.0
#同时修改网关
ifconfig eth0 192.168.1.12 netmask 255.255.255.0 gw 192.168.1.1 
```

修改物理地址

```bash
#修改 HWaddr 本机物理地址
ifconfig eth0 hw ether 06:22:08:10:21:31
#直接修改会报错提示设备正在使用，所有应该先关掉该网卡
ifconfig eth0 down
#然后再修改本机物理地址
ifconfig eth0 hw ether 06:22:08:10:21:31
#修改完后启用改网卡
ifconfig eth0 up
```

需要注意的是，不要在putty远程连接的时候做这种操作(关闭网卡)因为很有可能你关掉的就是你连接上去的那张网卡。

网络设置配置文件<br />
位于/etc/sysconfig/network,内容：

  1 NETWORKING=yes<br />
  2 NETWORKING_IPV6=no<br />
  3 HOSTNAME=localhost.localdomain

配置文件修改后重启等不会丢失，例如添加默认网关<br />
GATEWAY=192.168.1.1

保存退出后，重启服务

```bash
service network restart
```
