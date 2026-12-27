---
title: "Mac 安装 scala & spark"
description: "macOS 环境下安装配置 Java、Scala 2.11 与 Apache Spark 并跑通第一个 Hello World 示例的步骤记录。"
date: 2017-07-09T17:40:59+08:00
permalink: "/2017/07/09/mac-安装-scala-spark/"
lang: "zh"
categories: ["scala", "spark"]
tags: []
wpId: 2435
---

```text
# 确保已安装 java 7+

# spark 需要 scala 2.11.x (目前最新 2.12.x)
wget https://downloads.lightbend.com/scala/2.11.11/scala-2.11.11.tgz
tar zxvf scala-2.11.11.tgz
cd scala-2.11.11

# 配置环境变量
# export PATH="$PATH:`pwd`/bin"

# 检查安装是否成功
scala -version

# 本地模式设置 ip (for spark)
sudo hostname -s 127.0.0.1

# 安装 spark
wget https://d3kbcqa49mib13.cloudfront.net/spark-2.1.1-bin-hadoop2.7.tgz
tar zxvf spark-2.1.1-bin-hadoop2.7.tgz
cd spark-2.1.1-bin-hadoop2.7

# 启动 spark
./bin/spark-shell
# 没有报错即成功
```

然后就可以 hello world 了
