---
title: "ElemeFE Tech Talk: Building a High-Real-Time Monitoring System from Scratch"
description: "November 2016 internal tech talk at ElemeFE (field notes & lessons learned): full 32-slide PPTX download, God monitoring architecture, alert screenshots, and a 10-year observability retrospective."
date: 2016-11-03T14:00:00+08:00
permalink: "/en/2016/11/03/elemefe-2016-realtime-monitoring-system/"
lang: "en"
translationKey: "elemefe-2016-realtime-monitoring-system"
categories: ["Talks"]
tags: ["Talks", "Slides", "Node.js", "ElemeFE", "Observability"]
---

What is the most absurd alerting channel a front-end monitoring system can have? In 2016, our answer on the ground was: **a customer-support teammate tapping your shoulder to say users are seeing a blank screen.**

Three concrete pains pushed us to act: data-warehouse reports took up to a **week**, we had zero custom front-end performance telemetry, and there were no real-time alerts. Rather than waiting on procurement or staffing a heavy ELK deployment, we built our own real-time front-end monitoring pipeline (codenamed **God**) with the stack we knew best: Nginx, NATS, and Node.js Streams.

> This post preserves the **internal field notes and war stories** from November 3, 2016. Two weeks later, I distilled this into a general-purpose architecture blueprint for external teams at Beijing **SDCC 2016**—see the companion post: [SDCC 2016: Building a High-Performance Real-Time Monitoring System](/en/2016/11/18/sdcc-2016-frontend-track/).

## Session Info & Original Slides

- **Event**: ElemeFE Internal Tech Talk (Keynote Series)
- **Date**: November 3, 2016
- **Speaker**: Dingheng Huang (Lellansin)
- **Original Slides (`.pptx` Download)**: [纯手工搭建高实时监控系统.pptx (32 slides)](/slides/elemefe-2016-realtime-monitoring-system.pptx)
- **GitHub Archive**: [ElemeFE/keynote PPTX](https://github.com/ElemeFE/keynote/blob/master/PPT/%E7%BA%AF%E6%89%8B%E5%B7%A5%E6%90%AD%E5%BB%BA%E9%AB%98%E5%AE%9E%E6%97%B6%E7%9B%91%E6%8E%A7%E7%B3%BB%E7%BB%9F.pptx) · [Markdown Notes](https://github.com/ElemeFE/keynote/blob/master/markdown/%E6%89%8B%E5%B7%A5%E6%92%B8%E4%B8%AA%E7%9B%91%E6%8E%A7%E7%B3%BB%E7%BB%9F%20-%20%20%E9%BB%84%E9%BC%8E%E6%81%92.md)

---

## Key Architecture & Field Notes

### 1. Why Hand-Roll with Node.js + NATS?

Inspired by Sentry's motto—*"Never expect your users to report bugs for you"*—we traded turnkey breadth for shipping speed and sub-minute latency:
- **Non-blocking ingestion**: evaluated standard requests, `empty_gif`, Nginx UDP forwarding, `pass_proxy`, and `post_action` so telemetry never slowed primary traffic;
- **Lightweight buffering**: chose **NATS (GNATS)** over heavier brokers for high-throughput spike absorption;
- **Streaming pipeline**: modeled processing as composable `Node.js stream.pipe` filters (`God Filter` & `God Output` clusters) feeding Redis for real-time aggregation and MongoDB/Elasticsearch for triage.

![God Real-Time Monitoring System Architecture](/images/talks/elemefe-monitor-arch.png)

### 2. Alert Aggregation & Ownership

To prevent alert fatigue, errors were grouped per site and only fired email / Slack / SMS notifications when crossing a per-minute threshold (e.g., 10 occurrences/min), linked straight to an issue triage queue:

![God Alert Notification UI](/images/talks/elemefe-monitor-alert.png)

### 3. Three Lessons Worth More Than the Code

1. **Averages lie**: latency is heavy-tailed; rely on **median (P50), mode, and P90 (`up90`)** instead of means.
2. **The `Script error.` blind spot**: without proper CORS headers (`Access-Control-Allow-Origin` + `crossorigin`), cross-origin runtime exceptions collapse into an opaque `"Script error."`.
3. **The Streetlight Effect**: just like the drunk looking for lost keys only under the brightest lamppost, monitoring teams easily fixate on metrics that are cheap to collect while missing the real user-impact blind spots.

---

## 2026 Ten-Year Retrospective

- **Timeless principles**: Percentile-based metrics, alert deduplication, and guarding against the streetlight effect remain foundational rules of observability.
- **Commodified infrastructure**: Hand-wiring custom collectors, MQs, and three storage engines is long gone—**OpenTelemetry + ClickHouse** and mature SaaS/open-source platforms have commoditized the plumbing, shifting engineering leverage to semantic modeling and alert noise reduction.
