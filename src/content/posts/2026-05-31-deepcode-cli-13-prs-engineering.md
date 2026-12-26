---
title: "连续给 DeepCode CLI 提交 13 个 PR：从终端 TUI 打磨、Windows 排雷到 undici 连接预热与内存治理"
description: "按 2026 年 5 月 9 日至 30 日的时间线，完整记录给 lessweb/deepcode-cli 提交并全部合入的 13 个 PR（+3,237 / -541 行）：覆盖多行光标与 Resize、Shift+Enter 与 Undo/Redo、Ctrl+O 实时流、Windows CI 排雷、undici 180s Keep-Alive 降延迟 38%~43%、会话内存泄漏修复与核心模块解耦。"
date: 2026-05-31T18:00:00+08:00
permalink: "/2026/05/31/deepcode-cli-13-prs-engineering/"
lang: "zh"
translationKey: "deepcode-cli-13-prs-engineering"
categories: ["AI", "工程实践"]
tags: ["CLI", "TUI", "Node.js", "undici", "性能优化", "开源贡献"]
---

写一个能调通大模型 API 的终端脚本只需要半小时，但要把一个 **AI Coding CLI** 打磨到每天愿意在上面写几小时代码，真正决定体感的往往是那些藏在边边角角的工程细节：多行输入时光标会不会飘、拉宽终端窗口时界面会不会重影、Windows 上 CI 能不能绿、每轮对话停顿十几秒后再发 prompt 要不要重新做一次 TLS 握手、长时间挂着会不会内存泄漏。

2026 年 5 月 9 日到 5 月 30 日这三周里，我给 **[lessweb/deepcode-cli](https://github.com/lessweb/deepcode-cli)** 连续提了 **13 个 PR 并且全部合入**，累计改动 **`+3,237 / -541` 行**、触达 **72 次文件变更**。这篇笔记严格按当时的推进时间线，把这 13 个 PR 背后的现象、根因、实测数据和解法完整梳理一遍。

![DeepCode CLI 13 个 PR 实战阶段拆解与 undici 连接预热收益](/images/deepcode-cli-13-prs/deepcode-ttfb-and-prs.png)

## 13 个已合入 PR 时间线总览

| 日期 | PR | 改动规模 | 阶段 | 核心事项 |
| --- | --- | --- | --- | --- |
| `05-09` | [#26](https://github.com/lessweb/deepcode-cli/pull/26) | `+32 / -12` | TUI 交互 | 修复多行输入双光标与换行漂移 |
| `05-11` | [#41](https://github.com/lessweb/deepcode-cli/pull/41) | `+49 / -1` | TUI 交互 | 支持 Emacs 风格 `Meta+d` / `Meta+Backspace` 删词 |
| `05-11` | [#44](https://github.com/lessweb/deepcode-cli/pull/44) | `+31 / -0` | TUI 交互 | 终端 Resize 后清屏重绘输入区并保留 scrollback |
| `05-13` | [#52](https://github.com/lessweb/deepcode-cli/pull/52) | `+77 / -11` | TUI 交互 | 启用扩展按键上报，支持 `Shift+Enter` 换行 |
| `05-14` | [#59](https://github.com/lessweb/deepcode-cli/pull/59) | `+267 / -1` | TUI 交互 | 实现 Prompt Undo/Redo 栈（`Ctrl+-` / `Ctrl+Shift+-`） |
| `05-16` | [#75](https://github.com/lessweb/deepcode-cli/pull/75) | `+217 / -4` | TUI 交互 | 新增 `Ctrl+O` 运行中进程实时 stdout 查看器（1MB 上限） |
| `05-16` | [#76](https://github.com/lessweb/deepcode-cli/pull/76) | `+46 / -0` | 跨平台 CI | 搭建 3 OS × 4 Node 版本（12 Job）GitHub Actions 矩阵 |
| `05-16` | [#77](https://github.com/lessweb/deepcode-cli/pull/77) | `+303 / -142` | 跨平台 CI | 一次性排清 Windows CI 失败（CRLF、MCP spawn、测试运行器） |
| `05-19` | [#90](https://github.com/lessweb/deepcode-cli/pull/90) | `+734 / -14` | 性能与治理 | 通知 Hook 环境变量契约（`STATUS`/`BODY` 等）与最小权限隔离 |
| `05-20` | [#100](https://github.com/lessweb/deepcode-cli/pull/100) | `+138 / -65` | 性能与治理 | 复用 OpenAI Client + `undici` 180s Keep-Alive 与连接预热 |
| `05-26` | [#123](https://github.com/lessweb/deepcode-cli/pull/123) | `+305 / -10` | 性能与治理 | 修复会话清理内存泄漏与工作目录残留，补 220 行回归测试 |
| `05-28` | [#130](https://github.com/lessweb/deepcode-cli/pull/130) | `+221 / -21` | 架构解耦 | 抽离独立 `telemetry.ts` 模块与 6 级优先级 opt-out 开关 |
| `05-30` | [#140](https://github.com/lessweb/deepcode-cli/pull/140) | `+817 / -260` | 架构解耦 | 从 `SessionManager` 抽离 277 行 `OpenAIMessageConverter` |

---

## 第一阶段（5 月 9 日～16 日）：把终端 TUI 交互打磨到顺手

### 1. 多行输入双光标与漂移（`#26`）

最初一上手写长 Prompt，换行到第二行时屏幕里竟然出现了**两个光标**，接近行尾自动折行时真实光标还会直接漂移回 `>` 提示符行首：

![PR #26 现场截图：多行输入时出现双光标与漂移](/images/deepcode-cli-13-prs/pr26-cursor-bug.png)

根因很典型：**同时依赖真实终端硬件光标定位与 Ink 虚拟文本光标渲染**，两者在多行软折行边界上根本无法保持同步。[#26](https://github.com/lessweb/deepcode-cli/pull/26) 直接隐藏真实终端光标，统一收敛为 Ink 文本内的单一虚拟光标，并把光标控制抽进 `src/ui/prompt/cursor.ts`。

### 2. 终端 Resize 后重绘输入区且不毁历史（`#44`）

拖动终端窗口改变列宽后，Ink 旧的折行行高计算失效，屏幕上瞬间留下一整排横线残影：

![PR #44 现场截图：终端窗口改变宽度后的历史行叠加残影](/images/deepcode-cli-13-prs/pr44-resize-bug.png)

很多暴力清屏方案会直接抹掉用户的滚动历史（scrollback），体验极差。[#44](https://github.com/lessweb/deepcode-cli/pull/44) 对齐 Claude Code 的处理方式：监听防抖稳定后的列宽 `stableColumns`，宽度变化时仅执行**当前屏重绘（`ESC[2J` + `ESC[H`）**并重新挂载静态消息区，既清掉视觉叠加，又让用户向上滚屏依旧能看完整历史输出。

### 3. 补齐开发者肌肉记忆：Emacs 删词、Shift+Enter 与 Undo/Redo（`#41` / `#52` / `#59`）

连续三天把终端里最影响写作流畅度的三套快捷键一次补齐：
- **`#41`（Emacs 删词）**：补齐 `Meta+d` 向后删词与 `Meta+Backspace` 向前删词（同时兼容 `ESC+DEL` 与 `ESC+BS` 序列）；
- **`#52`（`Shift+Enter` 换行）**：很多终端默认把 `Shift+Enter` 和 `Enter` 发成同一个 `\r`，导致根本分不清“换行”还是“提交”。在 Prompt 激活生命周期内主动开启终端 **extended key reporting**，让 `Enter` 保持提交、`Shift+Enter` 稳定插入换行；
- **`#59`（Prompt Undo / Redo）**：独立抽出 Undo/Redo 历史栈，解析 `modifyOtherKeys` 下的 `Ctrl+-` 与 `Ctrl+Shift+-`（并兼容 raw `0x1F` fallback）；提交、取消输入或执行 slash 命令后自动清空历史栈，避免误撤销把已经执行过的命令又恢复回来。

### 4. `Ctrl+O` 实时查看运行中 Bash 进程输出（`#75`）

AI Agent 跑单测、装依赖或编译项目时，命令一跑就是几十秒，如果终端只转一个 loading 圈，人会非常焦虑。[#75](https://github.com/lessweb/deepcode-cli/pull/75) 打通了一条低开销实时观测链路：

```mermaid
flowchart LR
  Bash["bash-handler.ts<br/>stdout / stderr data 事件"] -->|onProcessStdout| Exec["executor.ts → session.ts"]
  Exec --> Store["Map&lt;pid, string&gt;<br/>单进程环形上限 1 MB"]
  Store -->|按下 Ctrl+O| View["ProcessStdoutView 全屏覆盖层<br/>支持 ↑↓ 滚动查看实时输出"]
```

有运行中进程时 footer 自动提示 `· ctrl+o view output`，无进程时给出温和提示 `"No running process to inspect"`，同时严格限制每个 PID 最多缓存 **1 MB**，防止疯狂打印日志的子进程把 CLI 内存撑爆。

---

## 第二阶段（5 月 16 日）：12-Job 多平台 CI 与 Windows 排雷（`#76` / `#77`）

在 [#76](https://github.com/lessweb/deepcode-cli/pull/76) 里先把 GitHub Actions 矩阵架了起来：**Ubuntu / Windows / macOS × Node 18 / 20 / 22 / 24 = 12 个并行 Job**（设置 `fail-fast: false`，避免一个平台挂了遮蔽其他平台问题）。

矩阵一跑，**Windows 果然全红**，当天紧接着用 [#77](https://github.com/lessweb/deepcode-cli/pull/77)（`+303 / -142`，11 个文件）一次性排清三类跨平台地雷：
1. **71 个源文件全军覆没的 CRLF 坑**：`.prettierrc` 要求 `"endOfLine": "lf"`，但 Windows Git 默认 checkout 成 `CRLF`，导致 `prettier --check` 直接判 71 个文件全部格式不合规。新增根目录 `.gitattributes` 锁定 `* text=auto eol=lf` 根治；
2. **Windows 下 MCP 子进程 `spawn` 失败**：解决 `.cmd` / shell 路径与跨平台参数解析差异；
3. **测试脚本跨平台兼容**：替换依赖 Unix Shell 特性的测试调用方式，最终让 12 个 Job 全绿通过。

---

## 第三阶段（5 月 19 日～30 日）：性能压榨、内存治理与架构解耦

当交互和跨平台底座稳住之后，后两周的重心转向了**延迟、安全、内存与代码结构**这四个偏向“服务端级工程质量”的问题。

### 1. Notify Hook 最小权限隔离（`#90`）

[#90](https://github.com/lessweb/deepcode-cli/pull/90)（`+734 / -14`）为任务完成通知 Hook 设计了清晰的环境变量契约（`STATUS`、`FAIL_REASON`、`BODY`、`TITLE`），并顺手堵了一个很隐蔽的安全隐患：**`buildNotifyEnv` 不再把宿主机完整的 `process.env` 全量透传给外部通知脚本**，仅显式注入约定变量，避免 API Key 和本地凭证随着用户自定义通知脚本意外泄漏。

### 2. `undici` 180 秒 Keep-Alive 与连接预热：延迟直降 38%～43%（`#100`）

这是整个 5 月体感提升最明显的一个优化（[#100](https://github.com/lessweb/deepcode-cli/pull/100)）。

抓包测耗时时发现一个反直觉的事实：**Node.js 内置全局 `fetch`（基于 `undici`）默认的 TCP Keep-Alive 超时时间只有 4 秒！**

在服务端高频微服务之间 4 秒够用，但在 **AI Coding CLI** 场景下，用户阅读完模型输出、思考下一句指令往往需要 **10～30 秒**——远远超过了 4 秒阈值。于是几乎每一轮新对话、每一次 Tool Use 都要重新跑一遍完整的 TCP + TLS 握手（实测 **~127 ms**），把冷启动首字节延迟（TTFB）拖到了 **210 ms+**。

我们在 `src/common/openai-client.ts` 里做了两件事：
1. 创建独立的 `undici` `Agent({ keepAliveTimeout: 180_000 })`，把连接复用窗口拉长到 **3 分钟**，并做模块级 `OpenAI` Client 实例复用（当 `apiKey + baseURL` 不变时安全复用）；
2. 在 CLI 启动时异步做一次轻量连接预热，把首次握手挪出用户发第一条 Prompt 的关键路径。

```typescript
// src/common/openai-client.ts
import { Agent, fetch as undiciFetch } from "undici";

// 默认 undici keepAliveTimeout 仅 4s，远短于 CLI 用户 10–30s 的阅读间隔
const keepAliveAgent = new Agent({ keepAliveTimeout: 180_000 });
```

实测收益非常扎实：

| 指标 | 优化前（默认 4s） | 优化后（180s + 预热） | 改善幅度 |
| --- | --- | --- | --- |
| 每轮 TCP + TLS 握手 | 几乎每次请求重连（`~127 ms`） | 仅启动预热一次，3 分钟内复用 | 省去 `80~100 ms`/次 |
| 首字节延迟（TTFB） | `~210 ms` | `~130 ms` | **降低 38%～43%** |

### 3. 会话级内存泄漏排查与回归测试（`#123`）

CLI 长时间多会话切换后内存只涨不跌，顺着 `SessionManager` 查下去揪出了四处清理死角（[#123](https://github.com/lessweb/deepcode-cli/pull/123)，`+305 / -10`）：
- 会话删除与自动裁剪时，未同步清理 `file state`、`snippet`、`snippet counter` 与 `file version` 缓存；
- 删除会话后 bash 工具的工作目录状态残留，导致复用会话时 `cwd` 没有回落到项目根目录；
- `SessionManager.dispose` 漏掉了 `active prompt controller`、`session controller` 与 `process timeout controls` 的释放；
- 清理进程超时控制项时，严格限定**只处理当前运行期可确认的受控句柄**，绝不误杀宿主机上被 PID 复用的陈旧无关进程。

最后单独写了一份 **220 行的 `src/tests/memory-leak.test.ts`** 回归测试把删除、自动裁剪、`dispose` 与 `cwd` 重置全部锁死。

### 4. 为 2,884 行的 `session.ts` 瘦身（`#130` / `#140`）

月底最后两个 PR 聚焦可维护性：
- **`#130`（5 月 28 日，`+221 / -21`）**：将匿名遥测上报逻辑从 `session.ts` 抽出为独立的 `src/common/telemetry.ts`，并补齐显式 `telemetryEnabled` 开关与清晰的 **6 级配置优先级**（系统环境变量 > 项目 env > 项目 settings > 用户 env > 用户 settings > 默认 `true`），`session.ts` 中的 `reportNewPrompt()` 从 20 行缩减为 3 行委托调用；
- **`#140`（5 月 30 日，`+817 / -260`）**：把臃肿的消息格式组装逻辑从 `SessionManager` 剥离为 277 行的 `OpenAIMessageConverter`（暴露 `buildMessages`、`getTrailingPendingToolCallMessage`、`findToolFunction` 三个纯 API），并配齐 **508 行单元测试**，将 `session.ts` 从 **2,884 行直接瘦身至 2,644 行（净减 240 行）**。

---

## 小结

这 13 个 PR 做下来最大的感受是：**终端 AI 工具的工程复杂度一点也不比 Web 后端低**——前半程要和 ANSI 转义码、终端按键协议、跨平台行尾符死磕，后半程一样要面对连接池超时调优、资源句柄泄漏、最小权限环境隔离和巨型 God Class 解耦。把这些底层细节一个个磨平，CLI 才真正能从“能跑的 Demo”变成“趁手的日常主力工具”。
