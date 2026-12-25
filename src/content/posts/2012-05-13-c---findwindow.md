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


```csharp
        [DllImport("User32.dll", EntryPoint = "FindWindow")]
        private static extern IntPtr FindWindow(string lpClassName, string lpWindowName);

        private void button2_Click(object sender, EventArgs e)
        {
            IntPtr formHandle = FindWindow(null, "窗口标题");//0x0175015f十六进制坐标，十进制转十六进制（x高位，y低位）(0175)x=373,(015F)y=351
            SendMessage(formHandle, 0x0201, 0, (int)0x0175015f); //发送WM_LBUTTONDOWN=0x0201 左键按下
            SendMessage(formHandle, 0x0202, 0, (int)0x0175015f); //发送WM_LBUTTONUP=0x0202  左键抬起   
        }
```
