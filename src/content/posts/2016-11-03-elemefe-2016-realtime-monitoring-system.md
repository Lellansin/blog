---
title: "ElemeFE 内部分享：纯手工搭建高实时监控系统"
description: "2016 年 11 月于饿了么大前端（ElemeFE）内部分享《纯手工搭建高实时监控系统》（战地踩坑版）：附 32 页原版 PPTX 下载、God 架构图与告警界面，以及平均值误导、Script error 与路灯效应的十年复盘。"
date: 2016-11-03T14:00:00+08:00
permalink: "/2016/11/03/elemefe-2016-realtime-monitoring-system/"
lang: "zh"
translationKey: "elemefe-2016-realtime-monitoring-system"
categories: ["演讲"]
tags: ["Talks", "Slides", "Node.js", "ElemeFE", "可观测性", "土法炼钢"]
---

一个前端监控系统最荒诞的报警渠道是什么？2016 年我们在业务一线的答案是：**客服同学跑过来拍你的肩膀，说用户页面白了。**

那段时间我们被三个非常现实的痛点逼上了梁山：公司数据部门给报表有时要等**一周**（完全非实时）；只有粗粒度错误收集，**没有定制化的前端性能数据**；没有任何自动报警机制，线上出事故全靠用户投诉倒推。与其干等排期、或者拉一个大团队照搬重型方案，不如先用最趁手的工具，自己把第一版高实时前端监控系统（内部代号 **God**）手搓出来。

> 这篇记录的是 11 月 3 日团队内部分享的**战地实录与踩坑反思**；两周后，我把这套野路子进一步抽象成面向外部团队的通用架构，带去了北京 **SDCC 2016**，架构蓝图与数据模型提炼可见下一篇：[SDCC 2016 演讲：纯手工搭建一个高性能实时监控系统](/2016/11/18/sdcc-2016-frontend-track/)。

## 演讲信息与原版 PPT

- **活动**：饿了么大前端内部分享（ElemeFE Keynote）
- **时间**：2016-11-03
- **讲师**：黄鼎恒（冰森 / Lellansin）
- **原版 PPT（`.pptx` 本地下载）**：[纯手工搭建高实时监控系统.pptx（32 页）](/slides/elemefe-2016-realtime-monitoring-system.pptx)
- **GitHub 存档**：[ElemeFE/keynote PPTX](https://github.com/ElemeFE/keynote/blob/master/PPT/%E7%BA%AF%E6%89%8B%E5%B7%A5%E6%90%AD%E5%BB%BA%E9%AB%98%E5%AE%9E%E6%97%B6%E7%9B%91%E6%8E%A7%E7%B3%BB%E7%BB%9F.pptx) · [Markdown 图版](https://github.com/ElemeFE/keynote/blob/master/markdown/%E6%89%8B%E5%B7%A5%E6%92%B8%E4%B8%AA%E7%9B%91%E6%8E%A7%E7%B3%BB%E7%BB%9F%20-%20%20%E9%BB%84%E9%BC%8E%E6%81%92.md)

---

## 核心板书与实战设计

### 1. 为什么放弃买商用和照搬 ELK，选择 Node.js 手搓？

在 PPT 第 7–8 页，我们横向评估了三条路：
- **商业 APM（如 New Relic）**：成熟但定制成本与费用高，难以深度贴合国内复杂的移动端 H5 / 灰度场景；
- **全套 ELK**：查询与横向扩展强，但对当时一个小团队来说运维和落地周期偏重；
- **受 Sentry 启发自建**：特别认同 Sentry 的那句 Slogan——**“不要期望你的用户给你反馈问题”**。既然 Python 能撸，我们熟悉 Node.js，就干脆用 Node.js Stream + 轻量消息队列自己搭一套流式管道。

核心工程取舍很明确：**牺牲一部分“大而全”的通用扩展性，换取极致的落地速度与秒级实时性。**

### 2. God 实时监控系统的应用架构

下面这张就是原版 PPT 第 16 页的完整应用架构图：

![God 实时监控系统应用架构图](/images/talks/elemefe-monitor-arch.png)

几个当年踩出来的“土法巧思”：
- **低侵入接入层**：对比了普通请求、`empty_gif`、`nginx udp 转发`、`pass_proxy` 与 `post_action`，优先确保上报链路不拖慢主业务响应；
- **消息队列选型**：对比 RabbitMQ、ZeroMQ、Kafka 与 **GNATS（NATS）** 后，选了极轻量的 NATS 做实时数据削峰与解耦；
- **Node.js Stream 流式管道**：`MQ -> God Filter Cluster（按位置、UA、站点路径做清洗聚合） -> Redis 实时缓存 / God Output Cluster -> MongoDB & Elasticsearch`，把百万级日志拆成可组合的 `stream.pipe`。

### 3. 告警聚合与错误认领闭环

真正让业务方买单的，不是后台多酷炫，而是把“海量报错”变成“可执行的通知”——每分钟内同一站点报错超过阈值（如 10 条）才聚合发邮件/Slack/SMS，避免告警风暴，并在平台里支持按站点归类、指派认领与留言讨论：

![God 报错通知邮件界面截图](/images/talks/elemefe-monitor-alert.png)

### 4. 比代码更值钱的三个反思（PPT 结尾碎碎念）

1. **警惕平均值的误导**：网络耗时和页面加载是典型长尾分布，平均值很容易被少量极端慢请求拉歪，真正能反映用户体验的是**中位数（P50）、众数与 P90（up90）**。
2. **`Script error.` 的黑洞**：跨域脚本报错如果没有正确的 CORS 响应头（`Access-Control-Allow-Origin` + `crossorigin`），`window.onerror` 拿到的就只有一句毫无信息的 `Script error.`。
3. **路灯效应（Streetlight Effect）**：PPT 第 30 页我讲了个醉汉在路灯下找钥匙的笑话——“钥匙丢在暗处，但因为路灯下最亮，所以只在路灯下找”。做监控最怕陷入同样的陷阱：**只盯容易采集的指标，却对真正伤害用户转化率的盲区视而不见**；以及“修复一个 Bug 往往不是结束，而是暴露下一个系统性问题的开始”。

---

## 站在 2026 年的十年复盘

- **穿越了时间的铁律**：告警防风暴聚合、拒绝均值陷阱（看分位数）、警惕“路灯效应”，这三条十年后依然是可观测性领域最容易被新人忽略的核心原则。
- **已经被时代接管的部分**：纯手工拼装接入层、消息队列与多套存储（Redis + MongoDB + ES）的草莽时代已经结束。如今 **OpenTelemetry 协议标准化 + ClickHouse / 成熟开源可观测底座**早已把底层管道彻底商品化，今天再从零手搓采集和存储层就是重复造轮子，真正的壁垒转移到了**业务语义建模与告警降噪**上。
