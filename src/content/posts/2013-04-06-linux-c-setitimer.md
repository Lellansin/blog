---
title: "Linux c setitimer 设置计时发送信号"
description: "Linux C 语言使用 setitimer() 设置毫秒级高精度定时器并触发信号，可用于上传下载速率控制等场景。"
date: 2013-04-06T04:12:09+08:00
permalink: "/2013/04/06/linux-c-setitimer-设置计时发送信号/"
lang: "zh"
categories: ["Linux"]
tags: []
wpId: 459
---

```c
view plaincopy to clipboardprint?/*    
Filename    : timer.cpp    
Compiler    : gcc 4.1.0 on Fedora Core 5    
Description : Linux setitimer() set the interval to run function    
Synopsis    : #include <sys/time.h>    
int Linux setitimer(int which, const struct itimerval *value, struct itimerval *ovalue);    
struct itimerval {    
struct timerval it_interval;    
struct timerval it_value;    
};    
struct timeval {    
long tv_sec;    
long tv_usec;    
}  
Release     : 11/25/2006    
*/     
#include <stdio.h>    // for printf()     
#include <unistd.h>   // for pause()     
#include <signal.h>   // for signal()     
#include <string.h>   // for memset()     
#include <sys/time.h> // struct itimeral. Linux setitimer()     
void printMsg(int);     
int main() {     
// Get system call result to determine successful or failed     
int res = 0;     
// Register printMsg to SIGALRM     
signal(SIGALRM, printMsg);     
struct itimerval tick;     
// Initialize struct     
memset(&tick, 0, sizeof(tick));     
// Timeout to run function first time     
tick.it_value.tv_sec = 1;  // sec     
tick.it_value.tv_usec = 0; // micro sec.     
// Interval time to run function     
tick.it_interval.tv_sec = 1;     
tick.it_interval.tv_usec = 0;     
// Set timer, ITIMER_REAL : real-time to decrease timer,     
//            send SIGALRM when timeout     
res = Linux setitimer(ITIMER_REAL, &tick, NULL);     
if (res) {     
printf("Set timer failed!!n");     
}     
// Always sleep to catch SIGALRM signal     
while(1) {     
pause();     
}     
return 0;       
}     
void printMsg(int num) {     
printf("%s","Hello World!!n");     
}     
```

毫秒级，可以用来做上传下载的速度控制

```c

```

```c

```

```c

```
