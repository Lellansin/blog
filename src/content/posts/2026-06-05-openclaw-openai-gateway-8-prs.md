---
title: "给 OpenClaw 修了 8 个网关 PR 后：如何做好一个真正“兼容 OpenAI 协议”的 AI Gateway？"
description: "按 2026 年 3 月至 5 月的时间线，完整复盘给 openclaw/openclaw 提交并合入的 8 个 HTTP 网关 PR（累计 +4,794 / -141 行）：从断连 AbortController 止损、真实 usage 计量、Tool Calling 协议对齐，到全量采样参数与 tool_choice 强契约校验。"
date: 2026-06-05T14:00:00+08:00
permalink: "/2026/06/05/openclaw-openai-gateway-8-prs/"
lang: "zh"
translationKey: "openclaw-openai-gateway-8-prs"
categories: ["AI", "工程实践"]
tags: ["OpenClaw", "OpenAI", "AI Gateway", "Node.js", "TypeScript", "开源贡献"]
---

市面上声称“兼容 OpenAI API（`/v1/chat/completions`）”的 AI Agent 网关和代理层非常多，但真正接进生产工具链（SDK、Home Assistant 类自动化集成、评测框架、结构化输出管道）时，往往会发现：**“能跑通一段文本对话”距离“协议级兼容”之间，隔着一整套极容易被忽略的边界细节。**

从 2026 年 3 月底到 5 月底的两个多月里，我围绕 **OpenClaw** 的 OpenAI 兼容 HTTP 网关（`/v1/chat/completions` 与 `/v1/responses`）连续提了 8 个 PR 并全部合入主干，累计改动 **`+4,794 / -141` 行**、涉及 **89 次文件修改**。这篇文章按时间线把这 8 次改造串起来，拆解一个生产级 AI Gateway 真正要补齐的四块拼图。

![OpenClaw OpenAI 兼容网关 8 个已合入 PR 演进与改动规模](/images/openclaw-gateway-8-prs/openclaw-pr-timeline.png)

## 8 个已合入 PR 时间线总览

| 提交日期 | 合入日期 | PR | 改动规模 | 解决的核心协议缺口 |
| --- | --- | --- | --- | --- |
| `03-25` | `04-07` | [#54388](https://github.com/openclaw/openclaw/pull/54388) | `+289 / -10`（5 文件） | HTTP 客户端断连时向底层 Agent 透传 `AbortController` 取消信号 |
| `04-08` | `04-10` | [#62986](https://github.com/openclaw/openclaw/pull/62986) | `+713 / -30`（7 文件） | 非流式与 SSE 流式响应返回真实 `usage`，消除硬编码 0 |
| `04-14` | `05-11` | [#66278](https://github.com/openclaw/openclaw/pull/66278) | `+1,464 / -36`（17 文件） | 对齐 OpenAI Chat Completions 完整 Tool Calling 协议与回调闭环 |
| `05-13` | `05-13` | [#81275](https://github.com/openclaw/openclaw/pull/81275) | `+522 / -10`（14 文件） | 全链路透传 `temperature` 与 `top_p` 采样参数 |
| `05-15` | `05-15` | [#82004](https://github.com/openclaw/openclaw/pull/82004) | `+488 / -11`（9 文件） | 透传 `response_format` 结构化输出参数 |
| `05-19` | `05-25` | [#84094](https://github.com/openclaw/openclaw/pull/84094) | `+261 / -10`（9 文件） | 透传 `frequency_penalty`、`presence_penalty` 与 `seed` |
| `05-29` | `05-30` | [#87920](https://github.com/openclaw/openclaw/pull/87920) | `+362 / -6`（20 文件） | 透传并规范化 `stop` 停止词序列（覆盖 OpenAI 与 Anthropic 传输层） |
| `05-31` | `05-31` | [#88558](https://github.com/openclaw/openclaw/pull/88558) | `+695 / -28`（8 文件） | 强制执行 `tool_choice: "required"` 与指定函数调用契约 |

---

## 一、3 月 25 日：客户端断连止损（`#54388`）

最早撞上的坑非常痛：**HTTP 客户端已经超时或主动断开连接了，后台的大模型推理却还在吭哧吭哧跑完整轮 Turn。**

排查 `src/gateway/openai-http.ts` 和 `openresponses-http.ts` 时发现，原来的连接 `close` 监听器只做了两件事——把局部 `closed` 标志置为 `true`，然后取消订阅 Agent 事件流，却**从未中止正在飞行的 LLM 请求**。结果就是：
- 只要前端刷新、脚本 `Ctrl+C` 或上游代理超时重试，网关后台就会继续消耗完整的输出 Token 与算力；
- 在高并发场景下，孤儿推理任务还会持续占着会话锁与连接池。

[#54388](https://github.com/openclaw/openclaw/pull/54388) 在 `src/gateway/http-common.ts` 抽象出 `watchClientDisconnect`，在请求入口统一创建 `AbortController`，把 `abortSignal` 一路透传进 `buildAgentCommandInput` 与底层 Runner：

```typescript
// src/gateway/openai-http.ts
const runId = `chatcmpl_${randomUUID()}`;
const abortController = new AbortController();
const commandInput = buildAgentCommandInput({
  prompt: ...,
  runId,
  abortSignal: abortController.signal,
});
```

```mermaid
sequenceDiagram
  participant Client as HTTP Client
  participant GW as OpenClaw Gateway
  participant Runner as Embedded Agent Runner
  participant LLM as Upstream Provider

  Client->>GW: POST /v1/chat/completions (SSE)
  GW->>Runner: execute(commandInput, abortSignal)
  Runner->>LLM: stream request (signal)
  Client--xGW: TCP close / disconnect
  GW->>Runner: abortController.abort()
  Runner--xLLM: cancel in-flight stream immediately
```

配套在 `openai-http.test.ts` 与 `openresponses-http.test.ts` 各补了 107 行端到端断连测试，确保非流式与 SSE 两种模式下断连都能立刻触发取消。

---

## 二、4 月 8 日：从“假 0”到真实 `usage` 计量（`#62986`）

第二个高频踩坑点是**计量失真**。此前 `/v1/chat/completions` 在非流式响应里硬编码返回全 `0` 的 `usage`，流式响应更是没有按 OpenAI 规范暴露统计字段。对于依赖 `usage` 做成本归因、限流熔断或自动化断言的下游客户端，这直接导致监控账单全是 0。

[#62986](https://github.com/openclaw/openclaw/pull/62986)（`+713 / -30`）打通了嵌入式订阅生命周期（`pi-embedded-subscribe.handlers.lifecycle.ts`）到 HTTP 响应层的完整回传路径：
- 从 `result.meta.agentMeta.usage` 提取真实 `prompt_tokens`、`completion_tokens`、`total_tokens`；
- 非流式直接回填标准 `usage` 对象；
- 流式模式下对齐 OpenAI `stream_options.include_usage` 约定，在最后一个 chunk 前下发独立 `usage` 事件。

---

## 三、4 月 14 日：补齐 Tool Calling 完整协议闭环（`#66278`）

这是整个系列里改动最大的一役（`+1,464 / -36`，跨越 17 个文件，从 4 月 14 日一直打磨到 5 月 11 日合入）。

之前 OpenClaw 的 `/v1/responses` 已经支持客户端工具调用，但 `/v1/chat/completions` 还停留在纯文本路径：直接忽略请求里的 `tools` / `tool_choice`，响应里也不会返回 OpenAI 标准的 `tool_calls`，更不支持客户端执行完工具后回传 `role: "tool"` 结果的多轮续跑。

[#66278](https://github.com/openclaw/openclaw/pull/66278) 把整条 Chat Completions Tool Calling 状态机对齐到了 OpenAI 规范：

```mermaid
flowchart LR
  Req["1. 客户端请求<br/>messages + tools + tool_choice"] --> GW1["Gateway 解析工具定义<br/>映射为客户端工具集"]
  GW1 --> LLM1["模型决定调用工具<br/>finish_reason: tool_calls"]
  LLM1 --> ClientExec["2. 客户端本地执行工具<br/>拼接 role: tool 消息"]
  ClientExec --> GW2["3. 带完整历史再次请求<br/>Gateway 恢复工具上下文"]
  GW2 --> Final["模型综合工具结果<br/>输出最终回答"]
```

这一步打通之后，所有基于标准 OpenAI SDK 的外部集成（包括 Home Assistant 这类需要本地执行设备控制工具的自动化客户端）才能真正把 OpenClaw 当作标准 OpenAI 端点无缝接入。

---

## 四、5 月 13 日～5 月 29 日：参数透传的四连击（`#81275` / `#82004` / `#84094` / `#87920`）

Tool Calling 合入后，紧接着在 5 月中下旬集中清掉了一批“网关吃参数”的暗坑。很多 AI 网关的通病是：**入口 Schema 校验放行了字段，但在内部层层包装（Gateway → Command Input → Embedded Runner `streamParams` → Extra Params Wrapper → Provider Transport）的过程中，中间少接了一棒，参数就被静默丢掉了。**

顺着同一条链路，我们连发 4 个 PR 把 OpenAI 核心生成控制参数彻底打通：

```mermaid
flowchart LR
  HTTP["Inbound HTTP Body<br/>(snake_case)"] --> Parse["Gateway Boundary<br/>校验 &amp; 归一化 (400)"]
  Parse --> StreamParams["AgentStreamParams<br/>(camelCase 内部契约)"]
  StreamParams --> Extra["createStreamFnWithExtraParams<br/>extra-params 包装层"]
  Extra --> OpenAI["openai-transport-stream.ts"]
  Extra --> Anth["anthropic-transport-stream.ts"]
```

1. **`#81275`（5 月 13 日，`+522 / -10`）**：打通 `temperature` 与 `top_p`，在 `AgentStreamParams` 补入 `topP` 并修复 `extra-params.ts` 未向底层透传的问题；
2. **`#82004`（5 月 15 日，`+488 / -11`）**：打通 `response_format`（`responseFormat`），并兼容 `response_format` / `responseFormat` 别名，让 `json_object` 与 `json_schema` 结构化输出真正送达上游；
3. **`#84094`（5 月 19 日，`+261 / -10`）**：打通 `frequency_penalty`、`presence_penalty` 与可复现评测必备的 `seed`；
4. **`#87920`（5 月 29 日，`+362 / -6`，跨 20 个文件）**：打通 `stop` 停止词序列。这个字段比前几个更讲究边界校验——网关入口必须同时接受单个 `string` 或长度 1～4 的非空 `string[]`，非法形态直接返回 OpenAI 规范的 `400` 错误，再向下同时适配 OpenAI 与 Anthropic 两个 Provider 传输层（映射为 Anthropic 的 `stop_sequences`）。

---

## 五、5 月 31 日：把 `tool_choice` 从“建议”变成“强契约”（`#88558`）

最后一块拼图落在 5 月 31 日的 [#88558](https://github.com/openclaw/openclaw/pull/88558)（`+695 / -28`）。

做完 `#66278` 后会遇到一个很微妙的生产问题：客户端明确传了 `tool_choice: "required"`，或者指定了某一个具体函数（Chat Completions 的 `{ type: "function", function: { name: "foo" } }`，以及 Responses API 扁平形态 `{ type: "function", name: "foo" }`），但如果网关不做强约束，模型仍可能跳过工具直接回复一段闲聊文本，或者调用到未指定的其他工具。

`#88558` 在 `/v1/chat/completions` 与 `/v1/responses` 双端点补齐了强契约：
- **入口强校验**：指定的工具名如果不在请求 `tools` 列表里，或者传了 `required` 却没提供任何工具，直接在网关层拒绝并返回标准错误；
- **暴露工具集收敛**：对于指定函数（pinned function）的请求，主动把暴露给模型的客户端工具集收窄到目标函数本身，避免模型跑偏；
- **执行结果守门**：验证最终响应满足 `required` / 指定函数契约，不让下游结构化调用方拿到意料之外的纯文本降级结果。

---

## 小结：兼容层最容易踩的 4 条工程规律

回头看这 8 个 PR，其实可以浓缩成做任何 OpenAI 兼容网关时的 4 条检查清单：

1. **取消信号是一等公民**：只要网关后面挂着按 Token 计费的流式推理，就必须把 HTTP `close` 事件绑定到 `AbortController`，从入口一路贯通到 Provider fetch。
2. **绝不静默吞参数**：参数穿过 4～5 层内部抽象后最容易丢字段，要么明确透传并用传输层单测锁死（校验实际发出的 payload），要么对不支持的参数显式报错。
3. **入口归一化，出口协议化**：像 `stop`（字符串 vs 数组）、`tool_choice`（Chat Completions 嵌套格式 vs Responses 扁平格式）这类多形态字段，统一在网关边界做归一化与 400 校验，内部只流转强类型契约。
4. **双端点一致性**：同时提供 `/v1/chat/completions` 和 `/v1/responses` 时，生命周期取消、工具集收敛与错误码契约一定要共用同一套 helper 和测试矩阵，避免两边越走越远。
