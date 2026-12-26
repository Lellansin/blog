---
title: "Midway Serverless 从零到进入 CNCF Landscape 的工程演进"
description: "结合 2019–2020 年 GitHub 真实 PR 与代码 diff，深入回顾 Midway Serverless 在运行时事件模型重构、@Func 装饰器演进、tsc 增量编译踩坑到入选 CNCF Landscape 的工程实践。"
date: 2020-08-19T20:56:00+08:00
permalink: "/2020/08/19/midway-serverless-to-cncf-landscape/"
lang: "zh"
translationKey: "midway-serverless-to-cncf-landscape"
categories: ["Serverless", "开源"]
tags: ["Midway.js", "Serverless", "CNCF", "Node.js", "TypeScript", "开源"]
---

2020 年 8 月 19 日，[`cncf/landscape#1790`](https://github.com/cncf/landscape/pull/1790) 正式合并，**Midway Serverless** 作为开源云原生项目被收录进 **CNCF Landscape**。

回头翻看 2019 到 2020 年间在 GitHub 上留下的提交记录，从早期在 [Node 地下铁 #8 分享自定义 Node.js Serverless Runtime](/2019/03/16/node-subway-8-serverless-runtime/)，到把 Midway 接进前端工程体系、重构 FaaS 运行时事件模型、打磨装饰器语法与本地增量编译体验，中间有不少值得复盘的架构取舍和真实踩坑。这篇结合当时的核心 PR 代码 diff 做一次系统梳理。

---

## 一、先打通前端工程链路：`alibaba/ice` 服务端模板集成（2019.01 – 2019.02）

在全面转向 Serverless FaaS 之前，Node.js 服务端框架在前端团队落地遇到的第一个门槛往往是「前后端工程割裂」——前端用脚手架起项目，后端再另起一套目录和构建流程。

2019 年初，我们先在飞冰（`alibaba/ice`）里把 Midway 作为标准服务端模板接了进去：

- [`alibaba/ice#1213`](https://github.com/alibaba/ice/pull/1213)（`+639/-0`）与 [`#1214`](https://github.com/alibaba/ice/pull/1214)（`+440/-0`）：分别新增社区版 `midway` 与内部版 `@ali/midway` 服务端模板；
- [`alibaba/ice#1325`](https://github.com/alibaba/ice/pull/1325)（`+160/-65`）：整理服务端与 `client/` 前端构建目录的边界；
- [`alibaba/ice#1432`](https://github.com/alibaba/ice/pull/1432)（`+51/-19`）：为 EJS 视图层补充 `asset prefix` 支持，解决静态资源走 CDN 与本地开发路径不一致的问题。

同期也在 [`midwayjs/midway#136`](https://github.com/midwayjs/midway/pull/136) 补齐了英文文档，并在 `midwayjs/midway-examples` 补充了单元测试、Sequelize 与定时任务示例。这一步验证了「前端工程化 + TypeScript IoC 服务端」的一体化体验，也为后面 Midway Serverless 的开发范式定下了基调。

---

## 二、运行时事件模型重构：把触发器从回调数组抽象为 `FunctionEvent`（2020.02）

进入 2020 年，`midwayjs/midway-faas` 面临的核心问题是：**不同云厂商（阿里云 FC、腾讯云 SCF、AWS Lambda 等）的触发器事件格式千差万别**——HTTP、MQ、定时任务（Schedule）各自有不同的入参和上下文构造方式。

早期 `packages/runtime-engine` 里，`ServerlessBaseRuntime` 直接维护了一个扁平的回调数组：

```ts
// 重构前
export interface Runtime extends RuntimeExtension {
  eventHandlers: Array<(payload: any) => Promise<any>>;
}
```

这种设计的问题很明显：事件匹配（哪个触发器处理当前请求）、上下文构造（`getContext`）、参数转换（`transformInvokeArgs`）全部耦合在闭包里，既难复用也很难做多触发器路由。

在 [`midwayjs/midway-faas#31`](https://github.com/midwayjs/midway-faas/pull/31)（`refactor: adjust new event`，`+79/-73`）和紧随其后的兼容性修复 [`#35`](https://github.com/midwayjs/midway-faas/pull/35) 中，我们把运行时事件正式抽象为结构化的 `FunctionEvent` 接口，并在 `Runtime` 上引入 `invoke` 与 `triggerRoute`：

```ts
// 重构后（packages/runtime-engine/src/interface.ts）
export interface Runtime extends RuntimeExtension {
  eventHandlers: FunctionEvent[];
  invoke(...payload): Promise<any>;
  triggerRoute(...payload): Promise<FunctionEvent>;
}

export interface FunctionEvent {
  type: string;
  meta: object;
  match(...args): boolean;
  run?(...args): Promise<any>;
  getContext?(...args): Promise<any>;
  transformInvokeArgs?(...args): any[];
}
```

这个抽象把「**识别触发器类型**（`match`）」、「**构造请求上下文**（`getContext`）」、「**转换调用参数**（`transformInvokeArgs`）」和「**执行函数**（`run`）」彻底解耦。上层业务代码不再需要关心底层是 FC 还是 Lambda 的原始 event 结构，Runtime 引擎只需通过 `triggerRoute` 命中对应 `FunctionEvent` 即可完成调度。

---

## 三、装饰器 API 的两步演进：从 `@Func('') + @Handler` 收敛到直接 `@Func`（2020.02 – 2020.03）

在函数式编程和 IoC 类组织之间，开发者最常吐槽的是「一个文件只能暴露一个默认函数，或者写起来太啰嗦」。为了让一个 Service 类里能自然地承载多个 FaaS 入口，我们经历了两次非常典型的 API 迭代。

### 第一步：引入 `@Handler` 方法装饰器（[`#59`](https://github.com/midwayjs/midway-faas/pull/59)，`+192/-13`）

最初为了不破坏已有的类级别 `@Func` 扫描机制（`listModule(FUNC_KEY)`），我们在 `FaaSStarter` 里加入了 `HANDLER_KEY` 扫描，允许一个类上挂多个 `@Handler`：

```ts
@Provide()
@Func('')
export class IndexService implements FunctionHandler {
  @Inject()
  ctx;

  @Handler('index.entry')
  handler(event) {
    return event.text + this.ctx.text;
  }
}
```

跑通之后很快发现一个体感上的别扭点：类上必须多写一行毫无语义的 `@Func('')` 占位，仅仅是为了让 IoC 容器知道「这个类里藏着 FaaS 入口」。开发者每次都要记住 `@Provide()` + `@Func('')` + `@Handler('xxx')` 三个装饰器。

### 第二步：收敛为 `@Func` 直接修饰类方法（[`#100`](https://github.com/midwayjs/midway-faas/pull/100)，`+32/-33`）

一个月后，升级 `@midwayjs/decorator` 并提交了 `#100`，直接让 `@Func` 支持修饰类方法，同时把 `FaaSStarter` 里的 `getClassMetadata(FUNC_KEY, funModule)` 改为支持方法级元信息数组（包含 `funHandler`、`key`、`descriptor`、`middleware`）。代码立刻清爽了很多：

```ts
@Provide()
export class IndexService implements FunctionHandler {
  @Inject()
  ctx;

  @Func('index.entry')
  handler(event) {
    return event.text + this.ctx.text;
  }
}
```

同一天合并的 [`#102`](https://github.com/midwayjs/midway-faas/pull/102)（`refactor: expose handler not found error to invoker`）还把找不到 handler 时的异常透传给调用方，避免了本地调试或线上触发器配置拼错 handler 名称时静默失败。

这次两步迭代很能体现框架 API 设计的规律：**先用最小改动验证能力，再基于真实开发体感做减法，把不必要的样板装饰器砍掉。**

---

## 四、本地调试提速：`tsc --incremental` 增量编译的连续三个坑（2020.02）

TypeScript 写 Serverless 函数，本地每次 `invoke` 调试如果都要全量清目录再 `tsc` 编译，冷启动等待非常折磨人。于是我们决定引入 TypeScript 的 `incremental: true` 增量编译，结果连续提交了三个 PR（[`#44`](https://github.com/midwayjs/midway-faas/pull/44) → [`#50`](https://github.com/midwayjs/midway-faas/pull/50) → [`#51`](https://github.com/midwayjs/midway-faas/pull/51)）才把坑填平：

1. **JavaScript 经典默认值陷阱（`#44`）**：
   原本 `tsCompile` 里有一行：
   ```ts
   // ❌ options.clean 为 false 时，false || true 结果仍然是 true！
   clean: options.clean || true,
   ```
   导致无论怎么传 `clean: false`，构建目录每次都会被清空，`.tsbuildinfo` 缓存根本留不下来。修复后改为显式判断 `undefined`：
   ```ts
   clean: typeof options.clean === 'undefined' ? true : options.clean,
   ```
2. **本地调试 vs 线上打包的语义隔离（`#50` / `#51`）**：
   在 `InvokeCore`（本地调试）中，开启 `incremental: true` 时必须跳过 `this.cleanTarget(this.buildDir)` 才能复用增量编译缓存；但在 `PackagePlugin`（生产打包）中，如果也沿用增量缓存，可能会把旧文件或 `.tsbuildinfo` 一起打进部署 zip 包。因此最终在 `#51` 中明确拆开：
   - **本地调试（`serverless-invoke`）**：支持 `incremental: true`，跳过清空目录，追求二次调用速度；
   - **生产打包（`faas-cli-plugin-package`）**：强制 `incremental: false, clean: true`，保证每次发布的构建产物完全干净、可复现。

---

## 五、入选 CNCF Landscape（2020.08.19）

2020 年 8 月，我们向 CNCF 官方提交了 [`cncf/landscape#1790`](https://github.com/cncf/landscape/pull/1790)（*Add Midway Serverless*），补充了项目 Logo SVG 与 `landscape.yml` 条目，紧邻 Spring Cloud Function 归入 Serverless 框架分类：

```yaml
- item:
  name: Midway Serverless
  homepage_url: 'https://github.com/midwayjs/midway'
  repo_url: 'https://github.com/midwayjs/midway'
  logo: midway.svg
  twitter: 'https://twitter.com/js_midway'
  crunchbase: 'https://www.crunchbase.com/organization/alibaba'
```

8 月 19 日 PR 正式合并。对于一个从 Node.js 社区成长起来的 TypeScript Serverless 框架来说，能进入 CNCF Landscape 是一个阶段性的里程碑——它背后其实是无数次看似琐碎的接口重构、装饰器减法和构建链路踩坑一点点堆出来的。

---

### 相关阅读
- [Midway.js 启动剖析](/2019/02/18/midwayjs-startup-analysis/)
- [Node 地下铁第八期演讲：Node.js Serverless Runtime Implementation](/2019/03/16/node-subway-8-serverless-runtime/)
- [Serverless 平台的下一步](/2018/09/28/next-step-for-serverless-platforms/)
