---
title: "SDCC 2016 China Software Developers Conference: Building a High-Performance Real-Time Monitoring System"
description: "Invited talk at CSDN SDCC 2016 (Beijing) Front-End Track presenting a decoupled high-throughput streaming monitoring architecture and the func(URL, Time)=Data modeling abstraction."
date: 2016-11-18T14:00:00+08:00
permalink: "/en/2016/11/18/sdcc-2016-frontend-track/"
lang: "en"
translationKey: "sdcc-2016-frontend-track"
categories: ["Talks"]
tags: ["Talks", "SDCC", "Node.js", "Observability"]
---

On November 18, 2016, I presented *Building a High-Performance Real-Time Monitoring System from Scratch* in the Front-End Development track at **SDCC 2016 (China Software Developers Conference)** in Beijing.

Coming two weeks after our internal team talk, this session was tailored for external engineering teams—distilling the system down to its **decoupled high-throughput streaming pipeline** and **core data-modeling abstraction**.

> For the candid internal backstory and frontline pitfalls (`Script error.`, alert fatigue, and the Streetlight Effect), see the earlier internal talk: [ElemeFE Tech Talk: Building a High-Real-Time Monitoring System from Scratch](/en/2016/11/03/elemefe-2016-realtime-monitoring-system/).

## Session Info

- **Event**: SDCC 2016 China Software Developers Conference (CSDN)
- **Track**: Front-End Development
- **Topic**: Building a High-Performance Real-Time Monitoring System from Scratch
- **Date**: November 18, 2016 (Afternoon)
- **Location**: Beijing, China
- **Speaker**: Dingheng Huang (Lellansin; then Head of Node Team, Ele.me)
- **Companion Slides (`.pptx`)**: [纯手工搭建高实时监控系统.pptx (32 slides)](/slides/elemefe-2016-realtime-monitoring-system.pptx)
- **Official Speaker Archive**: [SDCC 2016 Speakers](https://sdcc.csdn.net/m/zone/sdcc_2016/speakers_list)

---

## Core Architecture Blueprint

### 1. Four-Stage Decoupled Streaming Pipeline

```mermaid
flowchart LR
  A["Front-End SDK<br/>Error &amp; Perf Beacons"] --> B["Low-Overhead Ingestion<br/>Nginx pass_proxy / post_action"]
  B --> C["Spike Buffer MQ<br/>NATS Cluster"]
  C --> D["Stream Processing<br/>Node.js Filter Pipeline<br/>(Geo / UA / Route)"]
  D --> E["Hot Path<br/>Redis Real-Time Rollups &amp; Alerts"]
  D --> F["Cold Path<br/>MongoDB + ES Search &amp; Triage"]
```

![High-Real-Time Monitoring Architecture](/images/talks/elemefe-monitor-arch.png)

### 2. Core Data Abstraction: `func(URL, Time) = Data`

By reducing diverse monitoring needs—post-release regression checks, regional canary verification, and multi-site comparisons—into a clean functional mapping `func(URL, Time) = Data`, teams could inspect live `pageLoaded` curves across production properties (`h.ele.me`, `h.ele.me/baida`, `h.ele.me/hongbao`) within minutes of deployment:

![Real-time pageLoaded performance curves across Ele.me sites](/images/talks/elemefe-monitor-perf.png)
