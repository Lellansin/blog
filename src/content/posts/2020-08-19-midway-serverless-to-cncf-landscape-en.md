---
title: "From Zero to the CNCF Landscape: The Engineering Evolution of Midway Serverless"
description: "Walking through real 2019–2020 GitHub PR diffs behind Midway Serverless's journey into the CNCF Landscape: alibaba/ice integration, FunctionEvent runtime refactoring, @Func decorator ergonomics, and tsc incremental compilation pitfalls."
date: 2020-08-19T20:56:00+08:00
permalink: "/en/2020/08/19/midway-serverless-to-cncf-landscape/"
lang: "en"
translationKey: "midway-serverless-to-cncf-landscape"
categories: ["Serverless", "Open Source"]
tags: ["Midway.js", "Serverless", "CNCF", "Node.js", "TypeScript", "Open Source"]
---

On August 19, 2020, [`cncf/landscape#1790`](https://github.com/cncf/landscape/pull/1790) was merged, officially listing **Midway Serverless** in the **CNCF Landscape** under Serverless Frameworks.

Looking back across our 2019–2020 commits—from sharing custom Node.js Serverless Runtime design at [Node Subway Season 8](/en/2019/03/16/node-subway-8-serverless-runtime/), to integrating Midway into front-end scaffolding, refactoring the FaaS event engine, refining decorator APIs, and fixing local incremental compilation—here is a diff-backed engineering log of the decisions that got us there.

---

## 1. Bridging Front-End & Back-End Tooling via `alibaba/ice` (Jan–Feb 2019)

Before going all-in on FaaS, the biggest adoption friction for Node.js server frameworks inside front-end teams was split project structures. In early 2019, we integrated Midway directly as a first-class server template in `alibaba/ice`:
- [`alibaba/ice#1213`](https://github.com/alibaba/ice/pull/1213) (`+639/-0`) & [`#1214`](https://github.com/alibaba/ice/pull/1214) (`+440/-0`): added community `midway` and internal `@ali/midway` server templates;
- [`alibaba/ice#1325`](https://github.com/alibaba/ice/pull/1325) & [`#1432`](https://github.com/alibaba/ice/pull/1432): cleaned up `client/` vs. server build boundaries and added EJS `asset prefix` support for CDN vs. local dev parity;
- [`midwayjs/midway#136`](https://github.com/midwayjs/midway/pull/136): expanded English docs and examples.

---

## 2. Refactoring Trigger Dispatch into `FunctionEvent` (Feb 2020)

Cloud FaaS providers (Alibaba Cloud FC, Tencent SCF, AWS Lambda) all pass wildly different payloads across HTTP, MQ, and timer triggers. Early `packages/runtime-engine` stored a flat callback array (`eventHandlers: Array<(payload: any) => Promise<any>>`), coupling trigger detection, context creation, and argument adaptation inside opaque closures.

In [`midwayjs/midway-faas#31`](https://github.com/midwayjs/midway-faas/pull/31) (`+79/-73`) and compatibility follow-up [`#35`](https://github.com/midwayjs/midway-faas/pull/35), we introduced structured `FunctionEvent` dispatch and `triggerRoute`:

```ts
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

Separating `match`, `getContext`, `transformInvokeArgs`, and `run` completely insulated user handlers from provider-specific event shapes.

---

## 3. Two-Step Decorator Ergonomics: `@Func('') + @Handler` → Direct `@Func` (Feb–Mar 2020)

To let one IoC service class expose multiple FaaS entrypoints cleanly, we iterated twice:
1. **Step 1 ([`#59`](https://github.com/midwayjs/midway-faas/pull/59), `+192/-13`)**: added method-level `@Handler('index.entry')` while requiring a dummy class-level `@Func('')` so existing class metadata scanning kept working.
2. **Step 2 ([`#100`](https://github.com/midwayjs/midway-faas/pull/100), `+32/-33`)**: upgraded `@midwayjs/decorator` so `@Func('index.entry')` decorated methods directly, eliminating the redundant `@Func('')` boilerplate—paired with [`#102`](https://github.com/midwayjs/midway-faas/pull/102) to surface handler-not-found errors explicitly instead of failing silently.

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

---

## 4. Three Pitfalls Enabling `tsc --incremental` Local Invocation (Feb 2020)

Speeding up local `invoke` loops with TypeScript `incremental: true` took three consecutive PRs ([`#44`](https://github.com/midwayjs/midway-faas/pull/44) → [`#50`](https://github.com/midwayjs/midway-faas/pull/50) → [`#51`](https://github.com/midwayjs/midway-faas/pull/51)):
1. **Classic JS falsy default bug (`#44`)**: `clean: options.clean || true` evaluated `false || true` to `true`, wiping `.tsbuildinfo` on every run! Fixed via explicit `typeof options.clean === 'undefined' ? true : options.clean`.
2. **Isolating local dev vs. production packaging (`#50`, `#51`)**: `serverless-invoke` enabled `incremental: true` without cleaning `buildDir` for fast local iteration, while `faas-cli-plugin-package` forced `incremental: false, clean: true` so production deployment archives never packaged stale files or `.tsbuildinfo`.

---

## 5. Entering the CNCF Landscape (August 19, 2020)

In August 2020, [`cncf/landscape#1790`](https://github.com/cncf/landscape/pull/1790) added Midway Serverless alongside Spring Cloud Function in `landscape.yml`. Getting a TypeScript/Node.js Serverless framework onto the CNCF map was ultimately built out of dozens of unglamorous interface refactors, API subtractions, and build-pipeline bug fixes.
