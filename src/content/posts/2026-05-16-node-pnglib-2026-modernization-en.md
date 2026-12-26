---
title: "Modernizing a 10-Year-Old Pure-JS PNG Encoder in 2026: Multi-Block DEFLATE Fixes, 35,270 ops/sec Benchmarks, and AI-Ready Docs"
description: "Inside 10 merged PRs (#15–#27) to Lellansin/node-pnglib on May 16, 2026: squashing decade-old >255px operator-precedence and Adler-32 multi-block bugs, testing across 21 Node.js environments, benchmarking 35,270 ops/sec against fast-png/pngjs, esbuild browser bundling past a TextEncoder binary trap, and restructuring docs for AI agents."
date: 2026-05-16T20:00:00+08:00
permalink: "/en/2026/05/16/node-pnglib-2026-modernization/"
lang: "en"
translationKey: "node-pnglib-2026-modernization"
categories: ["NodeJS", "Engineering"]
tags: ["Node.js", "PNG", "DEFLATE", "Benchmark", "esbuild", "Open Source"]
---

`Lellansin/node-pnglib` is a pure JavaScript PNG encoder I ported years ago from classic PNGlib—zero native bindings, assembling `IHDR`, `PLTE`, `tRNS`, `IDAT`, and `IEND` chunks directly in JavaScript.

On May 16, 2026, I gave this decade-old library a full modernization sprint across **10 merged PRs (`#15`–`#27`, `+733 / -140` lines)**: rooting out two subtle binary bugs that corrupted images larger than `255px`, migrating CI to a 21-environment GitHub Actions matrix, benchmarking against `fast-png` and `pngjs`, adding `esbuild` browser bundles, and rewriting `README.md` and `index.d.ts` for AI-agent readability.

![node-pnglib vs. Popular Node.js PNG Encoders Benchmark](/images/node-pnglib-2026-modernization/pnglib-benchmark-en.png)

## All 10 Merged PRs (May 16, 2026)

| # | PR | Diff | Area | Summary |
| --- | --- | --- | --- | --- |
| 1 | [#15](https://github.com/Lellansin/node-pnglib/pull/15) | `+56 / -16` | Binary Bug | Fix `>255px` `index()` operator precedence & DEFLATE block sizing |
| 2 | [#16](https://github.com/Lellansin/node-pnglib/pull/16) | `+75 / -0` | CI | Migrate Travis CI → GitHub Actions (17 Linux + 4 macOS Node versions) |
| 3 | [#17](https://github.com/Lellansin/node-pnglib/pull/17) | `+26 / -20` | Binary Bug | Fix multi-block `adler32` accidentally checksumming 5-byte block headers |
| 4 | [#18](https://github.com/Lellansin/node-pnglib/pull/18) | `+72 / -0` | Integrity Tests | Add `zlib.inflateSync` tests across the exact 65,535-byte boundary |
| 5 | [#22](https://github.com/Lellansin/node-pnglib/pull/22) | `+22 / -2` | Validation | Clamp `[R, G, B, A]` array color inputs to `[0, 255]` |
| 6 | [#23](https://github.com/Lellansin/node-pnglib/pull/23) | `+16 / -0` | Validation | Reject zero/negative/non-numeric canvas dimensions in constructor |
| 7 | [#24](https://github.com/Lellansin/node-pnglib/pull/24) | `+1 / -1` | Docs | Replace dead Travis/Coveralls badges with GitHub Actions |
| 8 | [#25](https://github.com/Lellansin/node-pnglib/pull/25) | `+174 / -78` | AI-Ready Docs | Restructure `README.md` & `index.d.ts` for AI agent & human clarity |
| 9 | [#26](https://github.com/Lellansin/node-pnglib/pull/26) | `+87 / -8` | Benchmark | Add `bench/compare.js` against `pnglib-es6`, `fast-png`, and `pngjs` |
| 10 | [#27](https://github.com/Lellansin/node-pnglib/pull/27) | `+204 / -15` | Browser | Add `esbuild` browser bundle + Playwright CI, fixing `TextEncoder` corruption |

---

## 1. Squashing Two Decade-Old Multi-Block DEFLATE Bugs (`#15`, `#17`, `#18`)

Issue #11 had long reported that any image wider/taller than `255px` rendered corrupted at the bottom. Under RFC 1951, an uncompressed (stored) DEFLATE block holds at most `65,535` bytes (`0xffff`); larger pixel streams (`pix_size = height * (width + 1)`) must be split across multiple blocks, each prefixed by a **5-byte block header**:

```mermaid
flowchart LR
  H["zlib 2B Header"] --> B1H["Block 1 Header (5B)<br/>BFINAL=0, LEN=65535"]
  B1H --> B1D["Pixel Payload 1<br/>65,535 bytes"]
  B1D --> B2H["Block 2 Header (5B)<br/>BFINAL=1, remaining"]
  B2H --> B2D["Pixel Payload 2<br/>remaining pixels"]
  B2D --> A["Adler-32 (4B)<br/>Pixels ONLY (no headers!)"]
```

### Bug 1: Operator Precedence in `index()` (`#15`)

```javascript
// Legacy bug: '+' binds tighter than bitwise '|'
// Evaluated as (i / 0xffff) | (0 + 1) -> always sets bit 0!
((i / 0xffff) | 0 + 1)
```

For single-block images (`pix_size <= 65535`), the bug stayed invisible. The moment a pixel crossed into block 2, offsets drifted. [#15](https://github.com/Lellansin/node-pnglib/pull/15) replaced bit-twiddling shortcuts with clean arithmetic (`Math.ceil(this.pix_size / 0xffff)` and explicit `this.blk_size = 0xffff`).

### Bug 2: `adler32` Checksumming Embedded Block Headers (`#17`)

Even after `#15`, strict decoders rejected `>=256px` PNGs because `deflate()` walked `this.buffer[index++]` linearly from `index(-1, 0)`—accidentally feeding the **5-byte DEFLATE block headers** between blocks into the `adler32` checksum! [#17](https://github.com/Lellansin/node-pnglib/pull/17) switched to nested `(y, x)` iteration via `this.index(x, y)` to skip headers cleanly and fixed the exact-boundary `BFINAL` check (`<` instead of `<=`).

[#18](https://github.com/Lellansin/node-pnglib/pull/18) locked these fixes in with `zlib.inflateSync` tests targeting exact `0xffff` boundaries (`254×257` = 65,535 B, `256×255` = 65,535 B, `256×256` = 65,792 B, `300×300` = 90,300 B). [#22](https://github.com/Lellansin/node-pnglib/pull/22) and [#23](https://github.com/Lellansin/node-pnglib/pull/23) followed up by clamping array RGB values to `[0, 255]` and rejecting invalid dimensions.

---

## 2. 21-Environment CI & Real Benchmark Results (`#16`, `#24`, `#26`)

[#16](https://github.com/Lellansin/node-pnglib/pull/16) migrated off Travis CI to GitHub Actions testing **17 Node.js major versions on Linux (v4–v24) + 4 on macOS (v18–v24)**.

[#26](https://github.com/Lellansin/node-pnglib/pull/26) benchmarked 5 PNG encoders on **Node.js 24 · Apple M-series MacBook Pro** (`150×50` canvas, 75px magenta `#F0F` line → PNG Buffer):

| Package | Color Mode | ops/sec | vs. Fastest |
| --- | --- | ---: | ---: |
| **node-pnglib** | indexed palette (1 B/px + stored DEFLATE) | **35,270** | **100%** |
| `pnglib-es6` | indexed palette | 17,127 | 48.6% |
| `pnglib` | indexed palette | 12,652 | 35.9% |
| `fast-png` | RGBA truecolor (4 B/px + zlib) | 5,640 | 16.0% |
| `pngjs` | RGBA truecolor (4 B/px + zlib) | 5,545 | 15.7% |

Being transparent about the trade-off matters: `node-pnglib` hits **6.2×–6.4×** the throughput of general-purpose RGBA libraries precisely because 1-byte indexed palettes + uncompressed stored DEFLATE blocks bypass zlib compression CPU—ideal for CAPTCHAs, pixel badges, and lightweight dynamic charts.

---

## 3. Restructuring `README.md` & `index.d.ts` for AI Agent Readability (`#25`)

In [#25](https://github.com/Lellansin/node-pnglib/pull/25) (`+174 / -78`), I redesigned the README and TypeScript definitions as an unambiguous contract for **both humans and AI coding agents**:
- Platform × Node compatibility matrix right at the top;
- Structured API tables specifying `Param`, `Type`, `Default`, `Description`, plus explicit **Throws** and silent out-of-bounds semantics;
- Exhaustive copy-pasteable color format examples (all 10 supported formats);
- Complete `ColorArg` union types in `index.d.ts` to eliminate LLM hallucination of method signatures.

---

## 4. Browser Support via `esbuild` & the `TextEncoder` Binary Trap (`#27`)

[#27](https://github.com/Lellansin/node-pnglib/pull/27) (`+204 / -15`) added `esbuild` browser bundling plus Playwright CI tests—and hit a classic binary-encoding bug. The PNG signature starts with byte `0x89` (`\x89PNG\r\n\x1a\n`). While Node's `Buffer.from(data, 'binary')` preserves single-byte Latin-1 values, calling `new TextEncoder().encode(data)` in the browser **UTF-8 re-encodes `0x89` into two bytes (`0xC2 0x89`)**, corrupting every generated PNG header.

The fix in `src/buf.js` maps bytes explicitly via `charCodeAt(i) & 0xff`:

```javascript
function newBuf(data) {
  if (typeof Buffer !== 'undefined') {
    return MAJOR > 5 ? Buffer.from(data, ENCODING) : new Buffer(data, ENCODING);
  }
  const arr = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    arr[i] = data.charCodeAt(i) & 0xff;
  }
  return arr;
}
```

Cleaning up ten years of subtle debt in one focused weekend—with verifiable deflate integrity tests, honest benchmarks, and clean browser support—is one of the most satisfying feelings in open-source maintenance.
