---
title: "C# 模拟鼠标单击事件 FindWindow实例"
description: "[DllImport( \" User32.dll \" , EntryPoint = \" FindWindow \" )] private static extern IntPtr FindWindow( string lpClassName, string lpWindowName); priv..."
date: 2012-05-13T16:18:00+08:00
permalink: "/2012/05/13/c-模拟鼠标单击事件-findwindow实例/"
lang: "zh"
categories: ["C#"]
tags: []
wpId: 804
---

<div class="cnblogs_code">
<pre>        [DllImport(<span style="color:#800000;">"</span><span style="color:#800000;">User32.dll</span><span style="color:#800000;">"</span>, EntryPoint = <span style="color:#800000;">"</span><span style="color:#800000;">FindWindow</span><span style="color:#800000;">"</span><span style="color:#000000;">)]
        </span><span style="color:#0000ff;">private</span> <span style="color:#0000ff;">static</span> <span style="color:#0000ff;">extern</span> IntPtr FindWindow(<span style="color:#0000ff;">string</span> lpClassName, <span style="color:#0000ff;">string</span><span style="color:#000000;"> lpWindowName);
</span>
        <span style="color:#0000ff;">private</span> <span style="color:#0000ff;">void</span> button2_Click(<span style="color:#0000ff;">object</span><span style="color:#000000;"> sender, EventArgs e)
        {
            IntPtr formHandle </span>= FindWindow(<span style="color:#0000ff;">null</span>, <span style="color:#800000;">"窗口标题</span><span style="color:#800000;">"</span><span style="color:#000000;">);</span><span style="color:#008000;">//</span><span style="color:#008000;">0x0175015f十六进制坐标，十进制转十六进制（x高位，y低位）(0175)x=373,(015F)y=351</span>
            SendMessage(formHandle, <span style="color:#800080;">0x0201</span>, <span style="color:#800080;">0</span>, (<span style="color:#0000ff;">int</span>)<span style="color:#800080;">0x0175015f</span>); <span style="color:#008000;">//</span><span style="color:#008000;">发送WM_LBUTTONDOWN=0x0201 左键按下</span>
            SendMessage(formHandle, <span style="color:#800080;">0x0202</span>, <span style="color:#800080;">0</span>, (<span style="color:#0000ff;">int</span>)<span style="color:#800080;">0x0175015f</span>); <span style="color:#008000;">//</span><span style="color:#008000;">发送WM_LBUTTONUP=0x0202  左键抬起</span><span style="color:#000000;">   
        }</span></pre>
</div>
