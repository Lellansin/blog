---
title: "给 rsocket-js 贡献 setupFrame 元数据支持：一次跨语言协议对齐"
description: "回顾 rsocket/rsocket-js PR #35：参考 rsocket-java 对齐 flags 计算逻辑，为 JS 客户端补齐 setupFrame metadata 支持。"
date: 2019-06-19T21:00:00+08:00
permalink: "/2019/06/19/rsocket-js-setupframe-metadata/"
lang: "zh"
categories: ["NodeJS", "开源"]
tags: ["RSocket", "JavaScript", "协议", "开源"]
---

2019 年 6 月，我给 [`rsocket/rsocket-js`](https://github.com/rsocket/rsocket-js) 提交了 [PR #35](https://github.com/rsocket/rsocket-js/pull/35)（`Support for sending metadata with setupFrame on js client`，`+39/-2`，`2019-06-19` 合并），补齐了 JS 客户端在 `setupFrame` 中携带 metadata 的能力。

## 背景

当时 `rsocket-java` 已经支持在建立连接的 `setupFrame` 中直接附带 metadata，但 `rsocket-js` 尚未对齐这一协议能力。对于需要在建连阶段就传递鉴权或路由元数据的场景，两侧实现存在明显差异。

## 关键实现

核心是参考 `rsocket-java` 中 `SetupFrameFlyweight.java` 的 flags 计算方式，在 `packages/rsocket-core/src/RSocketClient.js` 构建 `setupFrame` 时增加 `metadata` 字段并在存在时置位 `FLAGS.METADATA`（`flags: 256`），同时在 `RSocketClient-test.js` 补充了对应单元测试（2 个文件，共 `+39/-2` 行变更）：

```diff
     const {
       dataMimeType,
       keepAlive,
       lifetime,
+      metadata,
       metadataMimeType,
     } = config.setup;
+    let flags = 0;
+    if (metadata !== undefined) {
+      flags |= FLAGS.METADATA;
+    }
     return {
       data: undefined,
       dataMimeType,
-      flags: 0,
+      flags,
       keepAlive,
       lifetime,
       majorVersion: MAJOR_VERSION,
-      metadata: undefined,
+      metadata,
       metadataMimeType,
       minorVersion: MINOR_VERSION,
       resumeToken: null,
```

- **PR 链接**：[rsocket/rsocket-js#35](https://github.com/rsocket/rsocket-js/pull/35)
- **参考实现**：[`rsocket/rsocket-java` `SetupFrameFlyweight.java`](https://github.com/rsocket/rsocket-java/blob/102590efb48e9de9359aba984ac8a4dd6f054fb3/rsocket-core/src/main/java/io/rsocket/frame/SetupFrameFlyweight.java#L70)

## 小结

跨语言 RPC / 反应式协议库的协作贡献往往改动行数不多，但最关键的是严格对齐参考实现的二进制位标志（flags）与帧格式，并用单元测试把边界锁定下来。
