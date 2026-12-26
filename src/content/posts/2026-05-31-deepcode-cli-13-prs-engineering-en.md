---
title: "13 Merged PRs into DeepCode CLI: Terminal TUI Polish, Windows CI Fixes, undici Warmup, and Memory Hygiene"
description: "A chronological walkthrough of 13 merged PRs (+3,237 / -541 lines) to lessweb/deepcode-cli in May 2026: fixing multiline cursor drift, resize redraws, Shift+Enter & Undo/Redo, Ctrl+O live stdout, Windows CI CRLF/MCP bugs, cutting TTFB by 38%–43% via undici 180s Keep-Alive, and fixing session memory leaks."
date: 2026-05-31T18:00:00+08:00
permalink: "/en/2026/05/31/deepcode-cli-13-prs-engineering/"
lang: "en"
translationKey: "deepcode-cli-13-prs-engineering"
categories: ["AI", "Engineering"]
tags: ["CLI", "TUI", "Node.js", "undici", "Performance", "Open Source"]
---

Wiring up a terminal script that calls an LLM API takes thirty minutes. Turning an **AI Coding CLI** into a daily driver you actually enjoy living in for hours comes down to gritty engineering details: whether your cursor drifts on wrapped lines, whether resizing the terminal smears ghost lines over scrollback, whether CI stays green on Windows, whether pausing 15 seconds to read an answer triggers a fresh TLS handshake, and whether long sessions quietly leak memory.

Across three weeks in May 2026 (`05-09` to `05-30`), I submitted **13 PRs** to **[lessweb/deepcode-cli](https://github.com/lessweb/deepcode-cli)**—all 13 merged, totaling **`+3,237 / -541` lines** across **72 file changes**. Here is the chronological engineering log with exact root causes, screenshots, and measured numbers.

![DeepCode CLI 13 Merged PRs: Work Breakdown & undici Warmup Gain](/images/deepcode-cli-13-prs/deepcode-ttfb-and-prs-en.png)

## Timeline of All 13 Merged PRs

| Date | PR | Diff | Phase | Focus |
| --- | --- | --- | --- | --- |
| `05-09` | [#26](https://github.com/lessweb/deepcode-cli/pull/26) | `+32 / -12` | Terminal TUI | Fix double cursor & wrap drift in multiline prompt input |
| `05-11` | [#41](https://github.com/lessweb/deepcode-cli/pull/41) | `+49 / -1` | Terminal TUI | Add Emacs `Meta+d` and `Meta+Backspace` word deletion |
| `05-11` | [#44](https://github.com/lessweb/deepcode-cli/pull/44) | `+31 / -0` | Terminal TUI | Redraw input cleanly on terminal resize while preserving scrollback |
| `05-13` | [#52](https://github.com/lessweb/deepcode-cli/pull/52) | `+77 / -11` | Terminal TUI | Enable extended key reporting for `Shift+Enter` newlines |
| `05-14` | [#59](https://github.com/lessweb/deepcode-cli/pull/59) | `+267 / -1` | Terminal TUI | Add prompt Undo/Redo stack (`Ctrl+-` / `Ctrl+Shift+-`) |
| `05-16` | [#75](https://github.com/lessweb/deepcode-cli/pull/75) | `+217 / -4` | Terminal TUI | Add `Ctrl+O` live bash stdout/stderr viewer (1 MB per-PID cap) |
| `05-16` | [#76](https://github.com/lessweb/deepcode-cli/pull/76) | `+46 / -0` | Cross-Platform CI | Add 3 OS × 4 Node version (12-job) GitHub Actions matrix |
| `05-16` | [#77](https://github.com/lessweb/deepcode-cli/pull/77) | `+303 / -142` | Cross-Platform CI | Resolve Windows CI failures (71 CRLF files, MCP spawn, test runner) |
| `05-19` | [#90](https://github.com/lessweb/deepcode-cli/pull/90) | `+734 / -14` | Perf & Hygiene | Scoped `STATUS`/`FAIL_REASON`/`BODY`/`TITLE` env vars for notify hooks |
| `05-20` | [#100](https://github.com/lessweb/deepcode-cli/pull/100) | `+138 / -65` | Perf & Hygiene | Reuse OpenAI client + `undici` 180s Keep-Alive Agent & warmup |
| `05-26` | [#123](https://github.com/lessweb/deepcode-cli/pull/123) | `+305 / -10` | Perf & Hygiene | Fix session cleanup memory leaks & bash cwd residue (+220-line test suite) |
| `05-28` | [#130](https://github.com/lessweb/deepcode-cli/pull/130) | `+221 / -21` | Modularity | Extract `telemetry.ts` with 6-tier config precedence & opt-out toggle |
| `05-30` | [#140](https://github.com/lessweb/deepcode-cli/pull/140) | `+817 / -260` | Modularity | Extract 277-line `OpenAIMessageConverter` from `SessionManager` |

---

## Phase 1 (May 9–16): Making the Terminal TUI Feel Native

### 1. Eliminating Double Cursors on Wrapped Input (`#26`)

Typing a long prompt onto a second line produced **two cursors at once**, and wrapping near the right edge snapped the real cursor back to column 0:

![PR #26 screenshot: double cursor and wrap drift in multiline prompt](/images/deepcode-cli-13-prs/pr26-cursor-bug.png)

The root cause was mixing hardware terminal cursor positioning with Ink's virtual text cursor. [#26](https://github.com/lessweb/deepcode-cli/pull/26) hid the hardware cursor and standardized on a single Ink-rendered virtual cursor managed via `src/ui/prompt/cursor.ts`.

### 2. Clean Resize Redraw Without Wiping Scrollback (`#44`)

Resizing the terminal window invalidated Ink's previous line-wrap heights and left stacked horizontal ghost bars across the screen:

![PR #44 screenshot: ghost lines left behind after resizing the terminal](/images/deepcode-cli-13-prs/pr44-resize-bug.png)

Instead of nuking scrollback history, [#44](https://github.com/lessweb/deepcode-cli/pull/44) watched debounced `stableColumns` and issued a viewport-only redraw (`ESC[2J` + `ESC[H]`) plus static message remount—clearing artifacts while keeping scrollback intact.

### 3. Muscle-Memory Shortcuts: Emacs Word Delete, `Shift+Enter`, Undo/Redo (`#41`, `#52`, `#59`)

- **`#41`**: added `Meta+d` and `Meta+Backspace` (handling both `ESC+DEL` and `ESC+BS`);
- **`#52`**: enabled terminal **extended key reporting** during active prompt sessions so `Shift+Enter` inserts a newline while `Enter` submits;
- **`#59`**: extracted a standalone prompt Undo/Redo history stack decoding `Ctrl+-` / `Ctrl+Shift+-` under `modifyOtherKeys` (with raw `0x1F` fallback), clearing history on submit/cancel/slash commands.

### 4. `Ctrl+O` Live Process Stdout Viewer (`#75`)

Long-running tests or builds feel opaque behind a spinner. [#75](https://github.com/lessweb/deepcode-cli/pull/75) wired a bounded streaming pipeline from `bash-handler.ts` up to a full-screen `ProcessStdoutView` overlay:

```mermaid
flowchart LR
  Bash["bash-handler.ts<br/>stdout / stderr chunks"] -->|onProcessStdout| Exec["executor.ts → session.ts"]
  Exec --> Store["Map&lt;pid, string&gt;<br/>1 MB cap per PID"]
  Store -->|Press Ctrl+O| View["ProcessStdoutView overlay<br/>↑↓ line scrolling"]
```

---

## Phase 2 (May 16): 12-Job Cross-Platform CI & Windows Fixes (`#76`, `#77`)

[#76](https://github.com/lessweb/deepcode-cli/pull/76) introduced a **3 OS (Ubuntu/Windows/macOS) × 4 Node (18/20/22/24) = 12-job** GitHub Actions matrix (`fail-fast: false`). Windows immediately failed across the board—and [#77](https://github.com/lessweb/deepcode-cli/pull/77) (`+303 / -142`) fixed all three culprits in one pass:
1. **71 CRLF formatting failures**: `.prettierrc` enforced `lf`, while Windows Git checked out `crlf`. Adding `.gitattributes` (`* text=auto eol=lf`) resolved all 71 files cleanly;
2. **MCP child-process `spawn` failures on Windows**: fixed shell/binary invocation differences;
3. **Cross-platform test runner**: replaced Unix-only shell assumptions until all 12 CI jobs turned green.

---

## Phase 3 (May 19–30): Latency, Security, Memory, and Modularity

### 1. Scoped Notify Hook Environment (`#90`)

[#90](https://github.com/lessweb/deepcode-cli/pull/90) (`+734 / -14`) passed structured `STATUS`, `FAIL_REASON`, `BODY`, and `TITLE` variables to completion hooks—and tightened security by **stopping full `process.env` inheritance** into external notification scripts so local API keys and secrets cannot leak accidentally.

### 2. Cutting TTFB by 38%–43% with `undici` 180s Keep-Alive & Warmup (`#100`)

Profiling request latency uncovered a subtle Node.js default: **global `fetch` (`undici`) defaults to a `keepAliveTimeout` of only 4 seconds.** In an interactive CLI, developers routinely spend **10–30 seconds** reading a response before typing the next prompt—so almost every turn paid a fresh **~127 ms TCP + TLS handshake**, pushing cold TTFB above **210 ms**.

[#100](https://github.com/lessweb/deepcode-cli/pull/100) introduced a dedicated `undici` `Agent({ keepAliveTimeout: 180_000 })`, module-level `OpenAI` client caching (keyed by `apiKey + baseURL`), and async startup connection warmup:

```typescript
// src/common/openai-client.ts
import { Agent, fetch as undiciFetch } from "undici";

const keepAliveAgent = new Agent({ keepAliveTimeout: 180_000 });
```

| Metric | Before (4s default) | After (180s + warmup) | Improvement |
| --- | --- | --- | --- |
| TCP + TLS handshake | Nearly every turn (`~127 ms`) | Warmed once, reused for 3 min | `-80~100 ms` / call |
| First-byte latency (TTFB) | `~210 ms` | `~130 ms` | **-38% to -43%** |

### 3. Fixing Session Memory Leaks Without Risking Stale PIDs (`#123`)

[#123](https://github.com/lessweb/deepcode-cli/pull/123) (`+305 / -10`) closed four resource leaks on session deletion, pruning, and `SessionManager.dispose`:
- Cleared per-session `file state`, `snippet`, `snippet counter`, and `file version` caches;
- Reset bash `cwd` back to project root when reusing sessions;
- Released `active prompt controller`, `session controller`, and tracked process timeout controls—strictly limiting cleanup to live runtime-owned handles so reused OS PIDs on the host are never killed accidentally;
- Locked everything down with a **220-line `src/tests/memory-leak.test.ts`** regression suite.

### 4. Slimming Down a 2,884-Line `session.ts` (`#130`, `#140`)

- **`#130`**: extracted `src/common/telemetry.ts` with an explicit `telemetryEnabled` opt-out toggle and 6-tier precedence (system env > project env > project settings > user env > user settings > default `true`);
- **`#140`**: extracted `OpenAIMessageConverter` (277 lines + **508 lines of unit tests**) from `SessionManager`, shrinking `session.ts` from **2,884 → 2,644 lines** (`-240` net lines).

---

## Closing Thought

Building a great AI CLI touches the entire stack—ANSI escape sequences and terminal input protocols at the top, Windows CI and connection-pool tuning in the middle, and leak-free lifecycle governance underneath. Polishing those unglamorous layers is what turns a weekend prototype into a daily engineering tool.
