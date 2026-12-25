---
title: "Midway Serverless 从零到进入 CNCF Landscape 的工程演进"
description: "基于 GitHub 真实 PR 记录，回顾 Midway Serverless 在 2019–2020 年间打通 ice 模板、演进 @handler/@Func 运行时并进入 CNCF Landscape 的关键节点。"
date: 2020-08-19T20:56:00+08:00
permalink: "/2020/08/19/midway-serverless-to-cncf-landscape/"
lang: "zh"
categories: ["Serverless", "开源"]
tags: ["Midway.js", "Serverless", "CNCF", "Node.js", "开源"]
---

这篇文章基于我在 GitHub 上的真实 PR 记录，回顾 Midway Serverless 在 2019–2020 年间从工程脚手架、运行时重构到进入 **CNCF Landscape** 的几个关键节点。

## 一、与前端工程体系打通（2019.01 – 2019.02）

在更早的 Node.js 服务端模板探索中，我们先把 Midway 作为服务端模板接入了 `alibaba/ice`：

- [`alibaba/ice#1213`](https://github.com/alibaba/ice/pull/1213)（`2019-01-07`）：`feat: add midway server template`（`+639/-0`）
- [`alibaba/ice#1214`](https://github.com/alibaba/ice/pull/1214)（`2019-01-14`）：`feat: add @ali/midway server template`（`+440/-0`）
- [`alibaba/ice#1325`](https://github.com/alibaba/ice/pull/1325)（`2019-01-14`）：重构 `@ali/midway` 与 client 目录结构（`+160/-65`）
- [`alibaba/ice#1340`](https://github.com/alibaba/ice/pull/1340)（`2019-01-17`）：补全 README 文档（`+156/-117`）
- [`alibaba/ice#1432`](https://github.com/alibaba/ice/pull/1432)（`2019-02-18`）：为 EJS 视图补充 `asset prefix` 支持（`+51/-19`）

同时期在 [`midwayjs/midway#136`](https://github.com/midwayjs/midway/pull/136)（`2019-02-09`）补齐了英文文档翻译，并在 `midwayjs/midway-examples` 持续补充单元测试、Sequelize 与定时任务示例。

## 二、Serverless 运行时与开发体验迭代（2020.02 – 2020.03）

进入 2020 年后，核心工作转向 `midwayjs/midway-faas` 的运行时抽象、装饰器 API 与本地增量构建体验：

| PR | 合并日期 | 变更 | 核心内容 |
| --- | --- | --- | --- |
| [`#31`](https://github.com/midwayjs/midway-faas/pull/31) | `2020-02-04` | `+79/-73` | `refactor: adjust new event` — 调整事件对象结构 |
| [`#35`](https://github.com/midwayjs/midway-faas/pull/35) | `2020-02-05` | `+4/-1` | `fix: runtime engine refactor compatibility` — 运行时引擎重构兼容性修复 |
| [`#44`](https://github.com/midwayjs/midway-faas/pull/44) | `2020-02-16` | `+12/-5` | `feat: support tsc incremental before each invoke` — 每次调用前支持 `tsc` 增量编译 |
| [`#50`](https://github.com/midwayjs/midway-faas/pull/50) | `2020-02-18` | `+14/-2` | `fix: incremental args pass` — 修复增量编译参数传递 |
| [`#51`](https://github.com/midwayjs/midway-faas/pull/51) | `2020-02-19` | `+63/-16` | `fix: tsc incremental not work` — 修复增量编译未生效问题 |
| [`#59`](https://github.com/midwayjs/midway-faas/pull/59) | `2020-02-23` | `+192/-13` | `feat: @handler support` — 引入 `@handler` 装饰器支持 |
| [`#100`](https://github.com/midwayjs/midway-faas/pull/100) | `2020-03-31` | `+32/-33` | `feat: Support @Func class method` — 支持 `@Func` 类方法定义 |
| [`#102`](https://github.com/midwayjs/midway-faas/pull/102) | `2020-03-31` | `+5/-2` | `refactor: expose handler not found error to invoker` — 将找不到 handler 的错误透传给调用方 |

这一轮迭代把原本偏底层的 FaaS 事件与运行时差异逐步收敛到 TypeScript 装饰器（`@handler` / `@Func`）和更顺手的本地调试链路（`tsc` 增量编译）上。

## 三、进入 CNCF Landscape（2020.08.19）

2020 年 8 月 19 日，提交的 [`cncf/landscape#1790`](https://github.com/cncf/landscape/pull/1790)（*Add Midway Serverless*）正式合并，Midway Serverless 作为开源云原生项目被收录进 **CNCF Landscape**。

回头看，这段从早期 `Node 地下铁 #8` 探讨 Node.js Serverless Runtime，到打磨框架装饰器、本地增量编译、再被国际云原生生态收录的过程，也是我个人开源工程经历中很有代表性的一段记录。
