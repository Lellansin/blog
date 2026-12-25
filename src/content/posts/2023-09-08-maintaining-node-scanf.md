---
title: "维护 node-scanf 的这些年：从 Buffer.alloc 到参数校验与十六进制浮点"
description: "基于 Lellansin/node-scanf 2019–2023 年 PR 记录，回顾从 Prettier 兼容 Node v4、迁移 Buffer.alloc 到支持 hex float 与发布 v1.2.0 的维护过程。"
date: 2023-09-08T10:00:00+08:00
permalink: "/2023/09/08/maintaining-node-scanf/"
lang: "zh"
categories: ["NodeJS", "开源"]
tags: ["Node.js", "npm", "scanf", "开源维护"]
---

[`Lellansin/node-scanf`](https://github.com/Lellansin/node-scanf) 是我早期用 Node.js 实现的类 C 语言 `scanf` 库。虽然功能克制，但从 2019 年到 2023 年（以及后续持续维护），陆续做了几轮偏工程化的整理与兼容升级。

## 主要变更记录

| PR | 合并日期 | 变更 | 说明 |
| --- | --- | --- | --- |
| [`#20`](https://github.com/Lellansin/node-scanf/pull/20) | `2019-08-16` | `+1310/-61` | 引入 Prettier 统一代码风格 |
| [`#22`](https://github.com/Lellansin/node-scanf/pull/22) | `2019-08-16` | `+17/-17` | 调整 Prettier 配置以兼容 Node.js v4.x |
| [`#23`](https://github.com/Lellansin/node-scanf/pull/23) | `2019-08-20` | `+17/-1` | 增加参数校验 |
| [`#21`](https://github.com/Lellansin/node-scanf/pull/21) | `2019-12-20` | `+23/-3` | 支持带填充（padding）整数解析 |
| [`#25`](https://github.com/Lellansin/node-scanf/pull/25) | `2019-12-20` | `+68/-0` | 支持十六进制浮点数（hex float） |
| [`#26`](https://github.com/Lellansin/node-scanf/pull/26) | `2019-12-20` | `+11/-0` | 补充参数校验器 |
| [`#27`](https://github.com/Lellansin/node-scanf/pull/27) | `2019-12-20` | `+5/-1` | 发布 `v1.1.0` |
| [`#28`](https://github.com/Lellansin/node-scanf/pull/28) | `2019-12-20` | `+2/-2` | 修复废弃警告：`new Buffer` → `Buffer.alloc` |
| [`#29`](https://github.com/Lellansin/node-scanf/pull/29) | `2019-12-20` | `+2/-2` | 发布 `v1.1.1` |
| [`#45`](https://github.com/Lellansin/node-scanf/pull/45) | `2023-09-08` | `+2084/-3` | 发布 `v1.2.0` |

## 维护小库的一点体会

1. **老项目兼容性要克制**：引入 Prettier 之类的格式化工具时，顺手核对语法输出是否仍兼容旧版运行时（如 `#22` 保持 Node v4.x 兼容）。
2. **废弃 API 及时替换**：将 `new Buffer(...)` 迁移为 `Buffer.alloc(...)` 只有两行改动，却能避免新版 Node.js 控制台持续刷 deprecation warning。
3. **补齐边界特性与参数校验**：`hex float`、`padding integer` 和参数校验这类看似细小的能力，往往决定了基础工具库在实际解析场景下的可用性。

仓库地址：https://github.com/Lellansin/node-scanf
