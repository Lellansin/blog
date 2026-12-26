---
title: "SDCC 2016 中国软件开发者大会演讲：纯手工搭建一个高性能实时监控系统"
description: "2016 年 11 月 18 日受邀出席 CSDN SDCC 2016 中国软件开发者大会前端开发专题，分享《纯手工搭建一个高性能实时监控系统》的高吞吐流式架构与 func(URL, Time)=Data 数据建模方法论。"
date: 2016-11-18T14:00:00+08:00
permalink: "/2016/11/18/sdcc-2016-frontend-track/"
lang: "zh"
translationKey: "sdcc-2016-frontend-track"
categories: ["演讲"]
tags: ["Talks", "SDCC", "Node.js", "可观测性"]
---

2016 年 11 月 18 日下午，受邀出席北京 **SDCC 2016 中国软件开发者大会** 前端开发专题，分享《纯手工搭建一个高性能实时监控系统》。

距离团队内部分享刚好过去两周。这次面对来自不同公司、不同技术栈的外部研发团队，我把内部版里偏团队语境的吐槽都删掉了，重点抽离出能够跨团队复用的**高吞吐实时流式架构骨架**与**数据建模抽象**。

> 如果想看这套系统最初在团队内部的诞生背景，以及 `Script error.` 和“路灯效应”等一线踩坑实录，可以结合两周前的内部分享一起看：[ElemeFE 内部分享：纯手工搭建高实时监控系统](/2016/11/03/elemefe-2016-realtime-monitoring-system/)。

## 演讲信息

- **活动**：SDCC 2016 中国软件开发者大会（CSDN）
- **专场**：前端开发专题
- **议题**：《纯手工搭建一个高性能实时监控系统》
- **时间**：2016-11-18 下午
- **地点**：北京（三层第三会议室）
- **讲师**：黄鼎恒（冰森 / Lellansin，时任饿了么大前端 Node Team 负责人）
- **同源 PPT（`.pptx` 本地下载）**：[纯手工搭建高实时监控系统.pptx（32 页）](/slides/elemefe-2016-realtime-monitoring-system.pptx)
- **官方讲师存档**：[SDCC 2016 讲师列表](https://sdcc.csdn.net/m/zone/sdcc_2016/speakers_list)

---

## 核心板书：面向外部团队的架构提炼

### 1. 高吞吐实时链路的四层解耦

走出公司内部语境后，中间件具体用 RabbitMQ 还是 NATS 并不重要，核心在于以**数据流思想（Data Stream Thinking）**把整条链路拆成互不阻塞的四层：

```mermaid
flowchart LR
  A["前端 SDK<br/>错误 &amp; 性能打点"] --> B["低侵入接入层<br/>Nginx pass_proxy / post_action"]
  B --> C["高速缓冲 MQ<br/>NATS 集群削峰解耦"]
  C --> D["流式过滤层<br/>Node.js Stream Filter<br/>(地理 / UA / 站点路径)"]
  D --> E["热数据实时层<br/>Redis 分钟级聚合与告警"]
  D --> F["冷数据检索层<br/>MongoDB + ES 归类检索"]
```

对应的完整系统落地拓扑（原版 PPT 架构图）：

![高实时监控系统应用架构](/images/talks/elemefe-monitor-arch.png)

### 2. 核心数据建模：`func(URL, Time) = Data`

在 PPT 第 25 页，我把看似繁杂的前端监控需求（错误率、首屏加载、地区灰度对比、发布前后性能波动）收敛成了一个极简的函数抽象：

```text
func(URL, Time) = Data
```

一旦把**页面/接口维度（URL + 标签）**与**时间窗口（Time Bucket）**定为第一索引，上层的三类高频业务诉求就能统一到同一套查询引擎上：
1. **发布即观测**：代码刚上线几分钟就能看到实时的 `pageLoaded` 曲线变化，而不是等第二天的离线报表；
2. **地区灰度验证**：按地域维度切片，快速量化 CDN 或优化策略在特定区域的真实收益；
3. **跨站点对比**：把核心主站与活动页（例如 `h.ele.me`、`h.ele.me/baida`、`h.ele.me/hongbao`）放在同一时间轴上横向比对。

下面这张就是 PPT 第 24 页展示的真实线上 `pageLoaded` 实时性能监控曲线：

![h.ele.me 多站点实时性能监控曲线](/images/talks/elemefe-monitor-perf.png)
