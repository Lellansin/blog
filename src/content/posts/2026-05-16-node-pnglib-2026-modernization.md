---
title: "给 10 年前的纯 JS PNG 编码库做一次 2026 现代化改造：多块 DEFLATE 修复、35,270 ops/sec 实测与 AI 友好文档重构"
description: "记录 2026 年 5 月 16 日对 Lellansin/node-pnglib 连续合入 10 个 PR（#15～#27）的完整改造：根治潜伏多年的 >255px 运算符优先级与 Adler-32 多块校验 Bug、搭建 21 环境 CI 矩阵、实测跑出 35,270 ops/sec、esbuild 浏览器打包避开 TextEncoder 二进制陷阱，以及面向 AI Agent 重构文档与类型定义。"
date: 2026-05-16T20:00:00+08:00
permalink: "/2026/05/16/node-pnglib-2026-modernization/"
lang: "zh"
translationKey: "node-pnglib-2026-modernization"
categories: ["NodeJS", "工程实践"]
tags: ["Node.js", "PNG", "DEFLATE", "Benchmark", "esbuild", "开源维护"]
---

`Lellansin/node-pnglib` 是我很多年前从经典 PNGlib 移植过来的一个纯 JavaScript PNG 编码库，主打极简、无原生编译依赖、直接手工拼装 PNG 二进制块（`IHDR` / `PLTE` / `tRNS` / `IDAT` / `IEND`）。

2026 年 5 月 16 日，我趁着周末集中对这个老项目做了一次彻底的现代化翻新，一口气合入了 **10 个 PR（`#15`～`#27`，累计 `+733 / -140` 行）**——不仅把两个潜伏多年、导致大图损坏的底层二进制 Bug 连根拔起，还顺手把 CI、多库 Benchmark、浏览器 esbuild 打包以及面向 AI Agent 阅读的文档和 TypeScript 类型全部补齐。

![node-pnglib vs 主流 Node.js PNG 编码库性能实测](/images/node-pnglib-2026-modernization/pnglib-benchmark.png)

## 10 个已合入 PR 清单（2026-05-16）

| 顺序 | PR | 改动规模 | 类别 | 核心内容 |
| --- | --- | --- | --- | --- |
| 1 | [#15](https://github.com/Lellansin/node-pnglib/pull/15) | `+56 / -16` | 二进制 Bug | 修复 `>255px` 大图 `index()` 运算符优先级与分块大小逻辑 |
| 2 | [#16](https://github.com/Lellansin/node-pnglib/pull/16) | `+75 / -0` | CI 迁移 | 从废弃的 Travis CI 迁移到 GitHub Actions（Linux 17 版本 + macOS 4 版本） |
| 3 | [#17](https://github.com/Lellansin/node-pnglib/pull/17) | `+26 / -20` | 二进制 Bug | 修复多块 DEFLATE 图像的 `adler32` 校验和把块头算进去的 Bug |
| 4 | [#18](https://github.com/Lellansin/node-pnglib/pull/18) | `+72 / -0` | 完整性测试 | 用 `zlib.inflateSync` 覆盖 65,535 字节精确边界测试矩阵 |
| 5 | [#22](https://github.com/Lellansin/node-pnglib/pull/22) | `+22 / -2` | 边界防御 | 数组颜色路径 `[R, G, B, A]` 补齐 `[0, 255]` clamp |
| 6 | [#23](https://github.com/Lellansin/node-pnglib/pull/23) | `+16 / -0` | 边界防御 | 构造函数拦截 `width < 1` 或 `height < 1` 非法尺寸 |
| 7 | [#24](https://github.com/Lellansin/node-pnglib/pull/24) | `+1 / -1` | 文档维护 | 更新 README 失效的 Travis / Coveralls 徽章 |
| 8 | [#25](https://github.com/Lellansin/node-pnglib/pull/25) | `+174 / -78` | AI 友好文档 | 面向 AI Agent 与人类开发者重构 `README.md` 与 `index.d.ts` |
| 9 | [#26](https://github.com/Lellansin/node-pnglib/pull/26) | `+87 / -8` | 性能压测 | 补齐 `bench/compare.js` 与 `pngjs`/`fast-png` 横向对比 |
| 10 | [#27](https://github.com/Lellansin/node-pnglib/pull/27) | `+204 / -15` | 浏览器支持 | 基于 `esbuild` 打包 + Playwright 浏览器测试，修复 `TextEncoder` 陷阱 |

---

## 一、连根拔起两个潜伏多年的大图二进制 Bug（`#15` / `#17` / `#18`）

老用户早就报过一个经典 Issue（#11）：画小图一切正常，但只要图片超过 `255×255`，生成的 PNG 下半截就会花掉甚至直接无法解码。追进 `src/pnglib.js`，发现是**两处极其隐蔽的 DEFLATE stored-block 分块 Bug 叠加**。

在 `node-pnglib` 里，每行像素前带 1 个 filter 字节，所以原始像素数据总长是 `pix_size = height * (width + 1)`。根据 RFC 1951，单个无压缩（stored）DEFLATE 块的最大负载是 `65,535` 字节（`0xffff`），超过就必须拆成多个块，每块前面插 **5 字节块头**（1 字节标志位 + 2 字节长度 + 2 字节长度按位取反）：

```mermaid
flowchart LR
  H["zlib 2B Header"] --> B1H["Block 1 头 (5B)<br/>BFINAL=0, LEN=65535"]
  B1H --> B1D["像素数据块 1<br/>65,535 bytes"]
  B1D --> B2H["Block 2 头 (5B)<br/>BFINAL=1, 剩余长度"]
  B2H --> B2D["像素数据块 2<br/>剩余像素"]
  B2D --> A["Adler-32 (4B)<br/>只校验纯像素流！"]
```

### Bug 1：`index()` 运算符优先级陷阱（`#15`）

原代码里计算当前像素前面隔了几个 5 字节块头时，写了一句：

```javascript
// 旧代码：+ 的优先级高于按位或 | ！
// 实际被解析成 (i / 0xffff) | (0 + 1)，也就是 (i / 0xffff) | 1
((i / 0xffff) | 0 + 1)
```

当 `pix_size <= 65535`（只有 1 个块）时，结果碰巧是对的；一旦像素跨进第 2 个块（`i >= 65535`），乘数直接算错，后面的像素全部写歪。同时旧的分块循环 `(i << 16) - 1 < this.pix_size` 也把 `65536` 和 `65535` 混在了一起。

[#15](https://github.com/Lellansin/node-pnglib/pull/15) 把总长度与分块循环全部改成了清晰无歧义的算术表达：

```javascript
this.data_size = 2 + this.pix_size + 5 * Math.ceil(this.pix_size / 0xffff) + 4;
this.blk_size = 0xffff;

for (let i = 0; i * this.blk_size < this.pix_size; ++i) {
  let size, bits;
  if ((i + 1) * this.blk_size < this.pix_size) {
    size = this.blk_size;
    bits = BUF.CODE_NUL; // 非最后一块
  } else {
    size = this.pix_size - i * this.blk_size;
    bits = BUF.CODE_SOH; // 最后一块 (BFINAL = 1)
  }
  ...
}
```

### Bug 2：`adler32` 顺手把 5 字节块头也校验进去了（`#17`）

修完 `#15` 后用标准 PNG 解码器严格校验，大图依然报校验和失败。一看 `deflate()` 里的 `adler32` 计算代码，瞬间破案：

```javascript
// 旧代码：从 index(-1, 0) 开始线性 ++ 扫描！
// 单块图像没问题，多块图像会把夹在中间的 5 字节 DEFLATE 块头当像素算进 adler32！
let index = this.index(-1, 0);
for (let i = 0; i < count; ++i) {
  s1 += this.buffer[index++];
  s2 += s1;
}
```

[#17](https://github.com/Lellansin/node-pnglib/pull/17) 改为按 `(y, x)` 二维循环并通过 `this.index(x, y)` 寻址，天然跳过所有块头；同时顺手修正了边界条件 `<=` 为 `<`，防止 `pix_size` 恰好等于 `65,535` 时 `BFINAL` 标志位没置 1。

紧接着 [#18](https://github.com/Lellansin/node-pnglib/pull/18) 直接用 Node.js 原生 `zlib.inflateSync` 写了一组严苛的边界完整性测试：

| 测试尺寸 | 像素流字节数 | DEFLATE 块数 | 验证目标 |
| --- | ---: | ---: | --- |
| `255×255` | `65,280` | 1 | 常规单块 |
| `254×257` | `65,535` | 1（精确边界） | 恰好打满 `0xffff` 时 `BFINAL` 与 `adler32` 正确 |
| `256×255` | `65,535` | 1（精确边界） | 另一组 `0xffff` 精确边界 |
| `256×256` | `65,792` | 2 | 跨越首个分块边界，验证跳过 5B 块头 |
| `300×300` | `90,300` | 2 | 真实大图多块端到端解压校验 |

顺手在 [#22](https://github.com/Lellansin/node-pnglib/pull/22) 和 [#23](https://github.com/Lellansin/node-pnglib/pull/23) 补齐了数组颜色 `[R, G, B, A]` 的 `[0, 255]` clamp（避免 `[300, 0, 0, 255]` 污染 `PLTE` 调色板块）与构造函数 `width >= 1 && height >= 1` 参数校验。

---

## 二、21 环境 CI 矩阵与真实性能 Benchmark（`#16` / `#24` / `#26`）

Travis CI 早已退出开源免费舞台，[#16](https://github.com/Lellansin/node-pnglib/pull/16) 把构建验证迁到了 GitHub Actions，直接拉了一张覆盖 **17 个 Linux Node.js 主版本（Node 4 到 Node 24）+ 4 个 macOS 版本（Node 18/20/22/24）** 的兼容矩阵，全部实跑绿灯。

接着在 [#26](https://github.com/Lellansin/node-pnglib/pull/26) 新增 `bench/compare.js`，在 **Apple M 系列 MacBook Pro + Node.js 24** 上，用统一场景（`150×50` 画布绘制 75px 洋红色 `#F0F` 水平线并输出 PNG Buffer）跟社区主流库真刀真枪跑了一轮：

| 编码库 | 色彩模式 | 吞吐（ops/sec） | 相对最快 |
| --- | --- | ---: | ---: |
| **node-pnglib（本库）** | indexed palette（1 byte/px + stored DEFLATE） | **35,270** | **100%** |
| `pnglib-es6` | indexed palette | 17,127 | 48.6% |
| `pnglib`（原版） | indexed palette | 12,652 | 35.9% |
| `fast-png` | RGBA truecolor（4 bytes/px + zlib） | 5,640 | 16.0% |
| `pngjs` | RGBA truecolor（4 bytes/px + zlib） | 5,545 | 15.7% |

数据上 `node-pnglib` 是同类调色板库的 **2×～2.8×**、通用 RGBA 库的 **6.2×～6.4×**。在 README 里我也诚实标注了背后的物理权衡：**快是因为 1 字节调色板索引 + 无压缩 stored 块省掉了 zlib 压缩 CPU 开销**，代价是输出体积比 zlib 压缩的真彩库略大——非常适合动态验证码、像素占位图、轻量图表等追求极速生成的场景。

---

## 三、面向 AI Agent 重构 README 与类型定义（`#25`）

这次翻新里我刻意做了一个很有 2026 时代感的小实验（[#25](https://github.com/Lellansin/node-pnglib/pull/25)，`+174 / -78`）：**把 README 和 `index.d.ts` 当成“同时给人类和 AI Coding Agent 阅读的协议文档”来重构。**

以前老开源库的 README 往往写得比较随意，参数类型、默认值、会不会抛异常、边界坐标怎么处理全靠翻源码猜——人类尚且费劲，AI Agent 更是动不动幻觉出不存在的方法名。重构时坚持了四条原则：
1. **顶部直接放平台 × Node 版本兼容矩阵**，一目了然；
2. **结构化 API 参数表**：明确列出 `Param / Type / Default / Description`，并单独加粗 **Throws** 条件和越界静默行为（如 `setPixel` 越界静默忽略、`constructor` 非法尺寸抛错）；
3. **穷举支持的输入格式**：把 10 种颜色输入格式（RGBA 数组、命名色、3/6/8 位 Hex、`rgb`/`rgba`/`hsl`/`hsla`、`transparent`）写成可直接抄走的代码块；
4. **同步完善 `index.d.ts`**：把 `ColorArg` 联合类型与所有公开方法签名补全，让编辑器补全和 Agent 静态检查零歧义。

---

## 四、浏览器支持与 `TextEncoder` 二进制大坑（`#27`）

最后一个 PR（[#27](https://github.com/Lellansin/node-pnglib/pull/27)，`+204 / -15`）用 `esbuild` 打通了浏览器端产物，并在 CI 里接了 Playwright 无头浏览器自动化验证。

适配浏览器时撞上了一个非常经典的二进制坑：PNG 文件头魔数的第一个字节是 `0x89`（`\x89PNG\r\n\x1a\n`）。在 Node.js 里 `Buffer.from(data, 'binary')` 按 Latin-1 单字节写入没问题；但在浏览器分支里，如果习惯性地用 `new TextEncoder().encode(data)`，它会按 **UTF-8** 把 `0x89` 重编码成两个字节 **`0xC2 0x89`**，直接把 PNG 魔数毁得面目全非！

修复方式简单而直接——浏览器环境放弃 `TextEncoder`，老老实实用 `charCodeAt(i) & 0xff` 逐字节写入 `Uint8Array`：

```javascript
// src/buf.js
function newBuf(data) {
  if (typeof Buffer !== 'undefined') {
    return MAJOR > 5 ? Buffer.from(data, ENCODING) : new Buffer(data, ENCODING);
  }
  // Browser: Latin-1 / binary encoding via char codes (avoid TextEncoder UTF-8 expansion)
  const arr = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    arr[i] = data.charCodeAt(i) & 0xff;
  }
  return arr;
}
```

---

## 小结

一个十年前的小库，花一天时间用 10 个干净利落的小 PR 把底层二进制 Bug、跨版本 CI、性能压测、浏览器兼容和 AI 时代文档规范全部补齐，过程其实非常解压。很多时候维护老开源项目不是为了炫技，而是把当年留下的技术债一笔笔还清，让它在新环境里继续稳稳地跑下去。
