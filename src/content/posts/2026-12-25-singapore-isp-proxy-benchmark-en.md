---
title: "QuanticData vs. IPRoyal Benchmark: 113 Rounds Over 18.5 Hours Testing $5.04 Singapore Static ISP Proxies"
description: "Spent $2.44 on QuanticData and $2.60 on IPRoyal for 1-day Singapore dedicated static ISP proxy trials, running 113 automated multi-region benchmark rounds every 10 minutes to expose hard <2 Mbps caps, GeoDNS detours to Europe, 40% connection resets, and broken UDP."
date: 2026-12-25T19:25:00+08:00
permalink: "/en/2026/12/25/singapore-isp-proxy-benchmark/"
lang: "en"
translationKey: "singapore-isp-proxy-benchmark"
categories: ["Engineering"]
tags: ["VPS", "Proxy", "Singapore", "Benchmark", "ISP", "QuanticData", "IPRoyal"]
---

I recently went looking for an affordable **Singapore static egress IP** capable of holding **10 Mbps+ consistently** with working UDP.

**QuanticData** and **IPRoyal** both sell 1-day trials for dedicated Singapore static ISP proxies—advertising *"up to 1 Gbps"* and *"Datacenter-like speeds"* respectively for roughly \$4–5/month. Rather than jumping straight into a monthly plan, I bought a 1-day trial from each and wired a `crontab` script to benchmark both every 10 minutes across **four vantage points** (Hangzhou China Unicom residential broadband, Shanghai cloud, Singapore cloud, and US cloud) until both trials expired—capturing **113 rounds** over **18.5 continuous hours** (`2026-12-25 00:38 → 19:20 CST`).

Upfront verdict: **those \$5.04 saved me a year of headaches.**

If you need **Singapore egress + steady 10 Mbps+ + working UDP**, neither of these \$2–5/month pure ISP proxies makes the cut: **QuanticData** is hard-capped below **`2 Mbps`** on the server side, while **IPRoyal** hits **`~58 Mbps`** locally in Singapore but suffers a **`40%` connection-reset failure rate** (and collapses to **`0.07 Mbps`** median from Hangzhou China Unicom). Because both failed on baseline speed and reliability, I stopped short of testing IPQS fraud scores or streaming unlocks.

---

## 1. Billing & Base Specs

| Spec | QuanticData | IPRoyal |
| --- | --- | --- |
| Plan | Premium ISP · Singapore · 1 IP | ISP Dedicated · Singapore · 1 IP |
| 1-Day Paid (incl. tax) | **\$2.44** (\$2.00 + 22% VAT \$0.44) | **\$2.60** (0% VAT) |
| Regular 30-Day Price | \$4.00 (100 GB/mo) / \$4.99 (unlimited) | \$5.20 (incl. 30% SG location surcharge) |
| Advertised Speed | up to 1 Gbps | Datacenter-like speeds |
| Access Pattern | Unified hostname gateway (GeoDNS) | Direct static IPv4 + dedicated ports (HTTP / SOCKS5) |
| Observed Egress ASN | `AS214143` SKYDIGITAL TELECOM LTD | `AS10031` WEBSATMEDIA PTE LTD (Satellite Over IP) |
| Observed Expiry | After 2026-12-25 18:00 CST | After 2026-12-25 18:50 CST |

Two caveats worth noting before buying: neither assigns a mainstream Singapore residential ISP (Singtel / StarHub / M1); and QuanticData's cheaper `Standard ISP` (\$3.76/30d) only allows web ports (`80` / `443` / `8080`).

---

## 2. Methodology & Measurement Definitions

To eliminate single-run noise and isolate cross-border loss, each 10-minute round tested **4 routes across 4 nodes**:

- **Vantage points**:
  - `sg` (Alibaba Cloud LightHouse Singapore): same-city baseline exposing true local latency and throughput ceilings;
  - `us` (US cloud node): high-bandwidth trans-Pacific comparison (direct baseline ~301 Mbps down / 92 Mbps up);
  - `macmini` (Hangzhou China Unicom AS4837): residential broadband direct baseline (~22 Mbps down / 4.8 Mbps up);
  - `sh` (Shanghai cloud node): domestic cloud comparison (direct Cloudflare timed out; summarized in table notes).
- **Routes per round (HTTP proxy)**: `direct`, `qd_auto` (`static.quanticdata.io:1337` via GeoDNS), `qd_sg_gw` (pinned to QuanticData's SG gateway IP via `--resolve`), and `ipr` (IPRoyal direct SG HTTP port `12323`).
- **Targets & accounting**:
  - Download: `https://speed.cloudflare.com/__down?bytes=5000000` (5 MB); Upload: `https://speed.cloudflare.com/__up` (1 MB), each with `curl --max-time 15`.
  - **Success rate definition**: finishing 5 MB in 15s requires >=2.67 Mbps. Slower links that receive `HTTP 200` and transfer data continuously until the 15s cutoff are still counted as connected with their measured `bytes / elapsed` rate.
  - **Time window**: `00:38 → 19:20 CST` (outside China's 20:00–23:30 evening peak—meaning peak-hour performance would only be worse).

<details>
<summary>Expand redacted curl benchmark commands and SOCKS5 UDP probe script</summary>

```bash
# HTTP proxy download / upload test (example: QuanticData pinned to SG gateway)
curl -s -o /dev/null --max-time 15 \
  --resolve static.quanticdata.io:1337:<SG_GATEWAY_IP> \
  -x "http://<USER>:<PASS>@static.quanticdata.io:1337" \
  -w 'DL %{http_code} %{time_starttransfer} %{size_download} %{speed_download}\n' \
  'https://speed.cloudflare.com/__down?bytes=5000000'

head -c 1000000 /dev/zero | curl -s -o /dev/null --max-time 15 \
  -x "http://<USER>:<PASS>@<PROXY_HOST>:<PORT>" \
  -X POST --data-binary @- \
  -w 'UL %{http_code} %{time_starttransfer} %{size_upload} %{speed_upload}\n' \
  'https://speed.cloudflare.com/__up'
```

```python
# SOCKS5 UDP ASSOCIATE live DNS packet probe
import socket, struct

s = socket.create_connection(("<PROXY_HOST>", 12324), timeout=10)
s.sendall(b"\x05\x01\x02"); s.recv(2)
user, pw = b"<USER>", b"<PASS>"
s.sendall(bytes([1, len(user)]) + user + bytes([len(pw)]) + pw); s.recv(2)
s.sendall(b"\x05\x03\x00\x01\x00\x00\x00\x00\x00\x00")
resp = s.recv(256)
assert resp[1] == 0, f"UDP ASSOCIATE rejected: REP={resp[1]}"
bnd_ip = socket.inet_ntoa(resp[4:8])
bnd_port = struct.unpack("!H", resp[8:10])[0]

usock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
usock.settimeout(5)
dns_q = b"\x12\x34\x01\x00\x00\x01\x00\x00\x00\x00\x00\x00\x07example\x03com\x00\x00\x01\x00\x01"
hdr = b"\x00\x00\x00\x01" + socket.inet_aton("1.1.1.1") + struct.pack("!H", 53)
usock.sendto(hdr + dns_q, (bnd_ip, bnd_port))
print("Reply bytes:", len(usock.recvfrom(2048)[0]))
```

</details>

---

## 3. Summary Across 113 Rounds

Excluding post-expiry rounds (`direct = 113`, `QuanticData = 105`, `IPRoyal = 110`):

| Node | Route | DL Success | Median DL TTFB | Median / Peak DL (Mbps) | UL Success | Median UL (Mbps) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| **`sg`** | `direct` (baseline) | 99% (112/113) | `0.07 s` | **420.08** / 558.96 | 99% | **123.71** |
| **`sg`** | **`ipr`** | **60% (66/110)** | `0.08 s` | **57.44** / 59.98 | 61% | **45.04** |
| **`sg`** | `qd_sg_gw` | 100% (105/105) | `0.08 s` | **1.35** / 1.99 | 83% | 1.71 |
| **`sg`** | `qd_auto` | 100% (105/105) | `0.15 s` | **0.28** / 1.88 | 55% | 0.93 |
| **`us`** | `direct` (baseline) | 58% (66/113)* | `0.08 s` | **301.36** / 365.77 | 58% | **91.99** |
| **`us`** | **`ipr`** | 48% (53/110) | `0.94 s` | **13.97** / 14.91 | 53% | **3.21** |
| **`us`** | `qd_sg_gw` | 70% (74/105) | `0.85 s` | **0.87** / 1.87 | 65% | 1.53 |
| **`us`** | `qd_auto` | 62% (65/105) | `1.35 s` | **0.46** / 1.48 | 62% | 1.23 |
| **`macmini`** | `direct` (baseline) | 99% (112/113) | `0.62 s` | **22.02** / 24.39 | 99% | **4.77** |
| **`macmini`** | `qd_auto` | 93% (98/105) | **`2.87 s`** | **1.49** / 1.77 | 91% | 1.31 |
| **`macmini`** | `qd_sg_gw` | 100% (105/105) | `0.90 s` | **0.69** / 1.75 | 68% | 1.22 |
| **`macmini`** | `ipr` | 65% (71/110) | **`4.41 s`** | **0.07** / 0.39 | **0%** | — |

> **Notes**:
> - `*` All 47 missed `us` direct rounds were confirmed in logs as SSH banner-exchange timeouts from the scheduler to `us`, not `us` failing to reach Cloudflare. Reliability conclusions therefore rely on the 99%-healthy `sg` node.
> - **Shanghai (`sh`)**: `direct` and `qd_auto` timed out 100%; `ipr` succeeded 68% DL (median `0.08 Mbps`, TTFB `4.08 s`) / `1.06 Mbps` UL; `qd_sg_gw` succeeded only 5% (`0.37 Mbps`).

### Singapore Node 18.5-Hour Timeline

![Singapore Node 18.5-Hour Download Throughput Timeline](/images/sg-isp-proxy-benchmark/sg-throughput-timeline.svg)

Two completely different modes of failure jump off the chart:
- **IPRoyal (green / red dots)**: holds a steady **55–60 Mbps** whenever a connection succeeds, yet red failure dots (43 of 44 failures were `curl rc=56` connection resets) appear uniformly from midnight through evening—a **40% failure rate**.
- **QuanticData (yellow line)**: 100% uptime, yet pinned to the floor across all 105 rounds without ever touching **2 Mbps**.

### Cross-Node Median Comparison

![Cross-Node Median Download Throughput Comparison](/images/sg-isp-proxy-benchmark/nodes-median-comparison.svg)

Slicing `sg` by time of day confirms the behavior is structural rather than peak-hour congestion:

| Window (CST) | `direct` Baseline | `ipr` (IPRoyal) | `qd_sg_gw` (QuanticData) |
| --- | --- | --- | --- |
| **00:30–06:00** | 418.2 M (33/33) | 58.3 M (22/33, 67%) | 1.1 M (33/33) |
| **06:00–12:00** | 431.2 M (35/35) | 58.4 M (17/35, 49%) | 1.3 M (35/35) |
| **12:00–18:00** | 417.3 M (36/36) | 56.9 M (24/36, 67%) | 1.8 M (36/36) |
| **18:00–18:50** | 395.8 M (5/6) | 58.5 M (3/6, 50%) | *expired* |

> **Side Note on Alibaba Cloud Singapore 200M LightHouse**: During sustained stress testing on day 1, Alibaba Cloud throttled the instance down to `1.01 / 1.32 Mbps`—the infamous shared-peak 1 Mbps throttle. Once we backed off to light 10-minute probes on day 2, the throttle lifted completely and 112/113 rounds delivered **420 Mbps down / 124 Mbps up** (since the 200M cap applies to egress/upload, not ingress).

---

## 4. Three Root Pitfalls Exposed

1. **QuanticData: GeoDNS detour through Europe + hard `< 2 Mbps` per-IP throttle**  
   From Hangzhou China Unicom, `static.quanticdata.io` resolved to **Frankfurt (OVH) and Amsterdam (LeaseWeb)** before routing back to Singapore—pushing median TTFB to **2.87 s** (dropping immediately to **0.90 s** when pinned to the SG gateway). Even when pinned locally or tested with 4 parallel streams from a 300 Mbps US host, aggregate throughput stayed clamped at **`1.85–1.99 Mbps`**.
2. **IPRoyal: "Direct IP" that still runs on a multi-tenant reset-prone node**  
   Despite a fast 4.2 ms local `CONNECT` in Singapore, **40% of runs hit `rc=56` connection resets** (consistent with proxy-side concurrency caps or upstream RSTs). From Hangzhou Unicom, median TTFB hit **4.41 s** with `0.07 Mbps` down and `0/110` upload failures.
3. **SOCKS5 UDP: 0% packet delivery on both**  
   Both proxies accepted SOCKS5 `UDP ASSOCIATE` with `REP=0` and returned a relay port, yet real DNS UDP packets timed out after 5 seconds with zero replies. For QuanticData, this matched my unpurchased `UDP only` add-on; for IPRoyal, it contradicted their product page advertising TCP + UDP support on static ISP proxies.

---

## 5. Practical Takeaways

1. **Stop chasing "true Singapore residential ISP" proxies**: Singapore enforces strict NRIC/FIN broadband registration and prohibits resale, so retail "residential/ISP" proxies are almost always commercial ranges or niche ASNs. Prioritize **IP cleanliness + actual routing** over marketing labels.
2. **Don't expect \$2–5/mo ISP proxies to behave like high-speed tunnels**: They are built for scraping, antidetect browsers, and light API calls—not sustained 10 Mbps+ streams.
3. **For steady 10 Mbps+ and controllable UDP, rent your own VPS**: Running `mihomo` or `sing-box` with root access puts TCP/UDP, routing, and concurrency entirely under your control. Start monthly (never impulse-buy annual plans from small providers), verify ASN reputation, and run a real evening-peak download test from your own ISP first.
