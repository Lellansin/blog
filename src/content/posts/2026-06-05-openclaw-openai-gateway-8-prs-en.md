---
title: "8 Merged Gateway PRs into OpenClaw: What True OpenAI API Compatibility Actually Takes"
description: "A chronological engineering walkthrough of 8 merged PRs (+4,794 / -141 lines across 89 file touches) to openclaw/openclaw's OpenAI-compatible HTTP gateway—covering disconnect AbortController cancellation, real usage metering, Tool Calling alignment, parameter forwarding, and strict tool_choice contracts."
date: 2026-06-05T14:00:00+08:00
permalink: "/en/2026/06/05/openclaw-openai-gateway-8-prs/"
lang: "en"
translationKey: "openclaw-openai-gateway-8-prs"
categories: ["AI", "Engineering"]
tags: ["OpenClaw", "OpenAI", "AI Gateway", "Node.js", "TypeScript", "Open Source"]
---

Plenty of AI gateways claim to be "OpenAI API compatible" (`/v1/chat/completions`), yet the moment you wire them into real production SDKs, Home Assistant integrations, eval harnesses, or structured-output pipelines, the gap between *"returns chat text"* and *"true protocol compatibility"* shows up fast.

Between late March and late May 2026, I submitted **8 PRs** to **[openclaw/openclaw](https://github.com/openclaw/openclaw)**'s OpenAI-compatible HTTP gateway (`/v1/chat/completions` and `/v1/responses`)—all 8 merged, totaling **`+4,794 / -141` lines** across **89 file touches**. Following the exact chronological timeline, here are the four hard parts of building a production-grade OpenAI-compatible gateway.

![OpenClaw OpenAI-Compatible Gateway: 8 Merged PRs & Diff Volume](/images/openclaw-gateway-8-prs/openclaw-pr-timeline-en.png)

## Timeline of All 8 Merged PRs

| Opened | Merged | PR | Diff | Protocol Gap Resolved |
| --- | --- | --- | --- | --- |
| `03-25` | `04-07` | [#54388](https://github.com/openclaw/openclaw/pull/54388) | `+289 / -10` (5 files) | Propagate `AbortController` signal when HTTP clients disconnect |
| `04-08` | `04-10` | [#62986](https://github.com/openclaw/openclaw/pull/62986) | `+713 / -30` (7 files) | Return real `usage` (non-stream & SSE) instead of hardcoded zeros |
| `04-14` | `05-11` | [#66278](https://github.com/openclaw/openclaw/pull/66278) | `+1,464 / -36` (17 files) | Align `/v1/chat/completions` Tool Calling protocol & follow-up loop |
| `05-13` | `05-13` | [#81275](https://github.com/openclaw/openclaw/pull/81275) | `+522 / -10` (14 files) | Thread `temperature` and `top_p` through to upstream providers |
| `05-15` | `05-15` | [#82004](https://github.com/openclaw/openclaw/pull/82004) | `+488 / -11` (9 files) | Forward `response_format` for structured outputs |
| `05-19` | `05-25` | [#84094](https://github.com/openclaw/openclaw/pull/84094) | `+261 / -10` (9 files) | Forward `frequency_penalty`, `presence_penalty`, and `seed` |
| `05-29` | `05-30` | [#87920](https://github.com/openclaw/openclaw/pull/87920) | `+362 / -6` (20 files) | Forward & validate `stop` sequences across OpenAI and Anthropic transports |
| `05-31` | `05-31` | [#88558](https://github.com/openclaw/openclaw/pull/88558) | `+695 / -28` (8 files) | Enforce `tool_choice: "required"` and pinned function contracts |

---

## 1. March 25: Stop Burning Tokens on Client Disconnect (`#54388`)

The first bug hit immediately in real traffic: **when an HTTP client timed out or closed the connection mid-stream, the backend kept running the full LLM turn anyway.**

Inspecting `src/gateway/openai-http.ts` and `openresponses-http.ts` revealed that the socket `close` handler only flipped a local `closed` flag and unsubscribed from events—it never aborted the underlying agent execution. Every browser refresh, `Ctrl+C`, or proxy retry silently wasted tokens, compute, and session locks.

[#54388](https://github.com/openclaw/openclaw/pull/54388) introduced `watchClientDisconnect` in `src/gateway/http-common.ts`, wired a request-scoped `AbortController` into `buildAgentCommandInput`, and added 107 lines of disconnect tests per endpoint:

```typescript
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

---

## 2. April 8: Real `usage` Metering Instead of Hardcoded Zeros (`#62986`)

Previously, `/v1/chat/completions` returned hardcoded zero token counts in non-streaming responses and omitted OpenAI-compatible usage in SSE streams—breaking downstream cost attribution, rate limiters, and integration tests.

[#62986](https://github.com/openclaw/openclaw/pull/62986) (`+713 / -30`) propagated real token metrics from `result.meta.agentMeta.usage` through `pi-embedded-subscribe.handlers.lifecycle.ts` into both standard JSON responses and OpenAI `stream_options.include_usage` final SSE chunks.

---

## 3. April 14: Full Chat Completions Tool Calling Alignment (`#66278`)

This was the heaviest lift in the series (`+1,464 / -36` across 17 files, refined from April 14 until merge on May 11). While `/v1/responses` already handled client-side tool calls, `/v1/chat/completions` ignored inbound `tools` and `tool_choice`, never emitted `tool_calls`, and could not resume multi-turn loops when clients posted back `role: "tool"` results.

```mermaid
flowchart LR
  Req["1. Client Request<br/>messages + tools + tool_choice"] --> GW1["Gateway maps client tools"]
  GW1 --> LLM1["Model emits tool_calls<br/>(finish_reason: tool_calls)"]
  LLM1 --> ClientExec["2. Client executes tool locally<br/>appends role: tool message"]
  ClientExec --> GW2["3. Follow-up request<br/>Gateway restores tool context"]
  GW2 --> Final["Model synthesizes final answer"]
```

Once [#66278](https://github.com/openclaw/openclaw/pull/66278) landed, standard OpenAI SDK clients and automation platforms like Home Assistant could complete full request → tool call → local execution → follow-up loops seamlessly.

---

## 4. May 13–29: Four PRs Eliminating Silently Dropped Parameters (`#81275`, `#82004`, `#84094`, `#87920`)

A classic failure mode in layered AI gateways is **silent parameter dropping**: the inbound HTTP schema accepts a field, but one middle wrapper between the gateway and the provider transport forgets to forward it.

```mermaid
flowchart LR
  HTTP["Inbound HTTP Body<br/>(snake_case)"] --> Parse["Gateway Boundary<br/>Validate &amp; Normalize (400)"]
  Parse --> StreamParams["AgentStreamParams<br/>(camelCase internal contract)"]
  StreamParams --> Extra["createStreamFnWithExtraParams<br/>extra-params wrapper"]
  Extra --> OpenAI["openai-transport-stream.ts"]
  Extra --> Anth["anthropic-transport-stream.ts"]
```

Four focused PRs closed every gap along this pipeline:
1. **`#81275` (`+522 / -10`)**: threaded `temperature` and `top_p` (`topP`) through `AgentStreamParams` and `extra-params.ts`;
2. **`#82004` (`+488 / -11`)**: forwarded `response_format` / `responseFormat` so `json_object` and `json_schema` structured outputs actually reached upstream models;
3. **`#84094` (`+261 / -10`)**: forwarded `frequency_penalty`, `presence_penalty`, and `seed` for reproducible evaluations;
4. **`#87920` (`+362 / -6`, 20 files)**: normalized `stop` sequences at the gateway boundary (accepting a single string or 1–4 non-empty strings, returning OpenAI-compatible `400` errors on invalid shapes) and wired them into both OpenAI and Anthropic (`stop_sequences`) transports.

---

## 5. May 31: Enforcing `tool_choice` as a Hard Contract (`#88558`)

The final piece ([#88558](https://github.com/openclaw/openclaw/pull/88558), `+695 / -28`) turned `tool_choice: "required"` and pinned function calls (both Chat Completions nested `{ type: "function", function: { name } }` and Responses API flat `{ type: "function", name }`) from hints into enforced contracts across both endpoints:
- Reject unknown tool names or `required` requests with empty tool lists at the gateway boundary;
- Narrow the exposed client tool set to the pinned function so the model cannot drift to another tool;
- Validate that the resulting turn fulfills the contract instead of silently degrading to plain text.

---

## Four Takeaways for Building OpenAI-Compatible Gateways

1. **Treat cancellation as first-class**: bind HTTP `close` directly to `AbortController` all the way to the provider `fetch`.
2. **Never swallow parameters silently**: assert exact outbound transport payloads in unit tests, or return an explicit `400` if a parameter is unsupported.
3. **Normalize at the edge, type strictly inside**: handle polymorphic shapes (`stop`, nested vs. flat `tool_choice`) once at the boundary so internal layers stay clean.
4. **Keep dual endpoints in lockstep**: share helpers and parity tests across `/v1/chat/completions` and `/v1/responses` so behavior never diverges.
