---
title: "GIAC 2026 演讲：AI Agent 执行基础设施——主流 Agent 的 Sandbox 演进实践"
description: "2026 年 6 月 26 日于 GIAC 2026 深圳站「万能的 Agent」专题分享，拆解 Cursor、Claude Code、Cowork、OpenClaw 等主流 Agent 的 Sandbox 执行基础设施演进路径。"
date: 2026-06-26T14:30:00+08:00
permalink: "/2026/06/26/giac-2026-ai-agent-sandbox/"
lang: "zh"
translationKey: "giac-2026-ai-agent-sandbox"
categories: ["演讲"]
tags: ["Talks", "AI", "Agent", "Sandbox", "GIAC"]
---

2026 年 6 月 26 日（14:30–15:30），受邀在 **GIAC 2026 全球智能应用开发与架构大会（深圳）**「万能的 Agent」专题进行主题演讲。

## 演讲信息

- **活动**：GIAC 2026 全球智能应用开发与架构大会（深圳）
- **专题**：万能的 Agent
- **时间**：2026-06-26 14:30–15:30
- **地点**：深圳
- **讲师**：黄鼎恒（冰森 / Lellansin）

## 内容概要

随着 AI 编程工具从「代码补全」演进到「自主执行任务」，Cursor、Claude Code、OpenClaw、Cowork 等 Agent 应用具备了读取代码库、修改文件、执行命令、安装依赖、访问网络与调用浏览器等真实系统执行权限。

本次分享将 AI Agent 执行体系拆分为两层：
1. **Agent 应用层**：负责任务理解、代码修改、工具调用与执行编排；
2. **Sandbox 执行层**：负责隔离并约束文件系统、进程、网络、密钥与资源访问边界。

结合 Cursor、Claude Code、OpenClaw、Cowork 以及 OpenSandbox、E2B、CubeSandbox 等方案，系统梳理了从本机直接执行、OS 级权限控制、容器隔离、MicroVM/VM 隔离到 Sandbox as a Service 的演进路径。

## 相关链接

- **活动官网 / 课程页**：[GIAC 2026 课程页](https://giac.msup.com.cn/2026sz/course/19297)
- **讲师主页**：[黄鼎恒（冰森）· GIAC 2026](https://giac.msup.com.cn/2026sz/teacher/11641)
- **PPT**：[课程页「查看 PPT」入口](https://giac.msup.com.cn/2026sz/course/19297)（需在官网登录后查看）
