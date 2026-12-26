---
title: "QuanticData vs IPRoyal 实测：花 $5.04 跑了 113 轮，新加坡静态 ISP 代理 18.5 小时踩坑报告"
description: "花 $2.44 和 $2.60 买了 QuanticData 与 IPRoyal 的新加坡独享静态 ISP 代理 1 天试用，每 10 分钟从多节点实测 113 轮上下行带宽、TTFB 与 UDP，拆解硬限速、GeoDNS 绕欧与 40% 断流重置等真实坑点。"
date: 2026-12-25T19:25:00+08:00
permalink: "/2026/12/25/singapore-isp-proxy-benchmark/"
lang: "zh"
translationKey: "singapore-isp-proxy-benchmark"
categories: ["工程实践"]
tags: ["VPS", "代理", "新加坡", "网络测速", "ISP", "QuanticData", "IPRoyal"]
---

最近想给手头的环境找一个**月费别太贵、IP 归属新加坡、且国内到境外能稳跑 10 Mbps 以上**的固定出口。

翻了一圈各路测评，发现 **QuanticData** 和 **IPRoyal** 都提供按天卖的新加坡独享静态 ISP 代理，宣传页一个写着 `up to 1 Gbps`，一个写着 `Datacenter-like speeds`，月付折算下来也就 \$4–5 美元，看着非常诱人。

好在我留了个心眼，没直接上月付，而是各自花了几美元买了 1 天试用。结果第一晚测出来的数据离谱到让人怀疑人生——干脆写了个脚本挂进 `crontab`，每 10 分钟从 **杭州联通家宽、上海云节点、新加坡节点、美国节点** 同时跑一轮上下行测速，一路跑到两家到期失效，总共录下 **113 轮**（`2026-12-25 00:38 → 19:20 CST`，连续 18.5 小时采样）。

先把结论摊在前面：**这 \$5.04（约 ¥36）花得非常值，直接帮我避开了一整年的坑。**

如果你想要的也是「**新加坡 + 稳跑 10 Mbps+ + UDP 可用**」，这两家 \$2–5/月 档位的纯 ISP 代理基本都可以直接排除了：QuanticData 被服务端死死限在 **`< 2 Mbps`**，IPRoyal 虽然能冲到 **`~58 Mbps`**，但新加坡本地断流重置率高达 **`40%`**，杭州联通直连中位数更是惨到 **`0.07 Mbps`**。因为两家在速度与稳定性这一关就被一票否决，后续也就没有再深测 IPQS 风险分或流媒体 / AI 解锁。

---

## 一、两家试用账单与基础规格

| 维度 | QuanticData | IPRoyal |
| --- | --- | --- |
| 购买套餐 | Premium ISP · Singapore · 1 IP | ISP Dedicated · Singapore · 1 IP |
| 1 天实付（含税） | **\$2.44**（\$2.00 + VAT 22% \$0.44） | **\$2.60**（VAT 0%） |
| 30 天常规价 | \$4.00（100 GB/月）/ \$4.99（不限流量） | \$5.20（指定 SG 含 30% 地区溢价） |
| 宣传带宽 | up to 1 Gbps | Datacenter-like speeds |
| 接入方式 | 统一域名网关（GeoDNS 分配） | 直连静态 IPv4 + 独立端口（HTTP / SOCKS5） |
| 实测出口 ASN | `AS214143` SKYDIGITAL TELECOM LTD | `AS10031` WEBSATMEDIA PTE LTD（Satellite Over IP） |
| 实测失效时间 | 2026-12-25 18:00 后 | 2026-12-25 18:50 后 |

下单前还有两个容易忽略的小坑：第一，两家分到的都不是新加坡大众消费级家宽（Singtel / StarHub / M1）；第二，QuanticData 虽然有更便宜的 `Standard ISP`（\$3.76/30 天），但它只放行 Web 端口（80 / 443 / 8080），常规场景很容易踩雷。

---

## 二、测试方式与统计口径

为了避免单次测速抖动或单一机器瓶颈误导判断，我做了**四端交叉 + 18.5 小时连续采样**（每 10 分钟一轮）：

- **测试节点**：
  - `sg`（新加坡阿里云轻量）：同城基准，用来剥离跨境损耗，看代理本身在新加坡本地的真实延迟与峰值上限
  - `us`（美国云节点）：高带宽跨洋对照（直连基线约 301 Mbps 下行 / 92 Mbps 上行）
  - `macmini`（杭州联通 AS4837）：本地宽带直连视角（直连基线约 22 Mbps 下行 / 4.8 Mbps 上行）
  - `sh`（上海云节点）：国内云出口对照（直连 Cloudflare 全部超时，仅在表下补充说明）
- **测试路径（每节点每轮 4 条，均走 HTTP 代理）**：
  - `direct`：不走代理，直连 Cloudflare 作为基线
  - `qd_auto`：QuanticData 默认域名 `static.quanticdata.io:1337`（真实 GeoDNS 行为）
  - `qd_sg_gw`：强制 `--resolve` 到 QuanticData 新加坡接入网关 IP
  - `ipr`：IPRoyal 新加坡直连 HTTP 代理端口 `12323`
- **测速靶点与统计口径（重要）**：
  - 下行靶点为 `https://speed.cloudflare.com/__down?bytes=5000000`（5 MB），上行靶点为 `https://speed.cloudflare.com/__up`（1 MB），单次 `curl --max-time 15`。
  - **关于「连通率」与 `< 2.67 Mbps` 的口径说明**：15 秒下完 5 MB 理论至少需要 2.67 Mbps；对于低于该速率的链路，`curl --max-time 15` 收到 `HTTP 200` 响应头后在 15 秒时截断退出，仍按「已传输字节数 / 实际耗时」记录有效速率并计入下行连通（`HTTP 200` 且速度 > 0）。因此下表中的「下行连通率」代表**成功建连并持续传回数据的比例**，而非「15 秒内下完 5 MB 的比例」。
  - **时间窗口说明**：受 24 小时试用起止时间限制，采样覆盖 `00:38 → 19:20 CST`，未覆盖国内跨境最拥堵的 20:00–23:30 晚高峰——但在非高峰时段已表现如此，晚高峰只会更差。

<details>
<summary>展开查看脱敏后的测速命令与 SOCKS5 UDP 探测脚本</summary>

```bash
# HTTP 代理下行 / 上行测速（以 QuanticData 强锁 SG 网关为例）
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
# SOCKS5 UDP ASSOCIATE 真实 DNS 发包探测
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

## 三、113 轮实测数据总览

剔除各自到期失效后的轮次（有效轮数：`direct = 113`、`QuanticData = 105`、`IPRoyal = 110`），核心三端汇总如下：

| 节点 | 路径 | 下行连通率 | DL TTFB 中位数 | 下行中位数 / 峰值 (Mbps) | 上行连通率 | 上行中位数 (Mbps) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| **`sg`** | `direct`（基线） | 99% (112/113) | `0.07 s` | **420.08** / 558.96 | 99% | **123.71** |
| **`sg`** | **`ipr`** | **60% (66/110)** | `0.08 s` | **57.44** / 59.98 | 61% | **45.04** |
| **`sg`** | `qd_sg_gw` | 100% (105/105) | `0.08 s` | **1.35** / 1.99 | 83% | 1.71 |
| **`sg`** | `qd_auto` | 100% (105/105) | `0.15 s` | **0.28** / 1.88 | 55% | 0.93 |
| **`us`** | `direct`（基线） | 58% (66/113)* | `0.08 s` | **301.36** / 365.77 | 58% | **91.99** |
| **`us`** | **`ipr`** | 48% (53/110) | `0.94 s` | **13.97** / 14.91 | 53% | **3.21** |
| **`us`** | `qd_sg_gw` | 70% (74/105) | `0.85 s` | **0.87** / 1.87 | 65% | 1.53 |
| **`us`** | `qd_auto` | 62% (65/105) | `1.35 s` | **0.46** / 1.48 | 62% | 1.23 |
| **`macmini`** | `direct`（基线） | 99% (112/113) | `0.62 s` | **22.02** / 24.39 | 99% | **4.77** |
| **`macmini`** | `qd_auto` | 93% (98/105) | **`2.87 s`** | **1.49** / 1.77 | 91% | 1.31 |
| **`macmini`** | `qd_sg_gw` | 100% (105/105) | `0.90 s` | **0.69** / 1.75 | 68% | 1.22 |
| **`macmini`** | `ipr` | 65% (71/110) | **`4.41 s`** | **0.07** / 0.39 | **0%** | — |

> **表注**：
> - **`*` 关于 `us` 节点基线失败率**：`us` 的 `direct` 失败的 47 轮经日志核对 **100% 均为调度机到 `us` 的 SSH banner exchange 超时**，并非 `us` 连 Cloudflare 失败。因此**稳定性结论以基线 99% 正常的 `sg` 节点为准**，`us` 节点仅用于参考跨洋有效速率上限。
> - **上海节点（`sh`）补充**：`direct` 与 `qd_auto` 全程超时；`ipr` 下行连通 68%（中位数 `0.08 Mbps`，TTFB `4.08 s`）、上行中位数 `1.06 Mbps`；`qd_sg_gw` 仅连通 5%（中位数 `0.37 Mbps`）。

### SG 节点 18.5 小时时间线

![SG 节点 18.5 小时实测下行带宽时间线](/images/sg-isp-proxy-benchmark/sg-throughput-timeline.svg)

图里最刺眼的是两种截然不同的「不可用」：

- **IPRoyal（绿点 / 红点）**：只要能连上，基本稳在 **55–60 Mbps** 这一条水平线上；但红点（44 次失败中有 43 次是 `curl` 报 `rc=56` 连接重置）从凌晨到傍晚均匀出现，全天失败率高达 **40%**。
- **QuanticData（黄线）**：连通率 100%，但全程贴着地板爬，105 轮里峰值连 **2 Mbps** 都没摸到。

### 三端节点中位数横向对比

![三端节点下行带宽中位数对比](/images/sg-isp-proxy-benchmark/nodes-median-comparison.svg)

把 `sg` 节点按凌晨、上午、下午、晚间切开看，走势几乎没有昼夜差异：

| 时段（CST） | `direct` 基线 | `ipr`（IPRoyal） | `qd_sg_gw`（QuanticData） |
| --- | --- | --- | --- |
| **00:30–06:00 凌晨** | 418.2 M（33/33） | 58.3 M（22/33，67%） | 1.1 M（33/33） |
| **06:00–12:00 上午** | 431.2 M（35/35） | 58.4 M（17/35，49%） | 1.3 M（35/35） |
| **12:00–18:00 下午** | 417.3 M（36/36） | 56.9 M（24/36，67%） | 1.8 M（36/36） |
| **18:00–18:50 晚间** | 395.8 M（5/6） | 58.5 M（3/6，50%） | *已过期* |

> **Side Note｜关于阿里云新加坡「200M 轻量」跑出 420 Mbps 与 1M 流控的插曲**  
> 第一天傍晚测 `sg` 直连 Cloudflare 时，上下行被按在 `1.01 / 1.32 Mbps`，刚好撞上 V2EX 和 NodeSeek 常吐槽的「阿里云轻量 200M 共享峰值触发流控压到 1M」。但次日 18.5 小时的轻量定时采样证明它并非永久 1M，112/113 轮都能跑出 **420 Mbps 下行 / 124 Mbps 上行**——因为阿里云轻量的 200M 限制的是**出站（上行）峰值**，入站（下行）通常不卡 200M，只要不再持续跑满大流量，流控是会恢复的。

---

## 四、踩出来的三个核心问题

### 1. QuanticData：GeoDNS 绕欧 + 单 IP 硬限速 `< 2 Mbps`

QuanticData 走的是典型的**统一网关转发架构**：客户端连的是 `static.quanticdata.io`，再由网关按用户名路由到背后的新加坡出口 IP。

从新加坡节点解析这个域名，能落到 1.8 ms 的本地网关；但从杭州联通去解析，GeoDNS 直接把流量送去了**德国法兰克福（OVH）和荷兰阿姆斯特丹（LeaseWeb）**，等于绕了半个地球再回新加坡——表格里 `macmini -> qd_auto` 的 TTFB 中位数高达 **2.87 秒**，强锁新加坡网关后立刻降到 **0.90 秒**，直接印证了绕路问题。

更致命的是，就算强锁新加坡网关，甚至换到直连 300–500 Mbps 的美国节点开 4 线程并发，**总吞吐依然死死卡在 `1.85–1.99 Mbps`**。这不是线路波动，而是服务端实打实的带宽硬上限。

### 2. IPRoyal：名义「直连 IP」，实际仍是高频断流的多租户代理节点

很多人容易把「直连 IP」理解成「独享不限速」，但 IPRoyal 这轮测下来狠狠打脸：它给的确实是新加坡本地的静态 IPv4 + 独立端口（`sg` 连过去 `CONNECT` 只要 4.2 ms），但背后依然是代理商托管的**多租户共享代理节点**。

结果就是：同城 `sg` 跑起来很快（中位数 57.4 Mbps），但 **40% 的轮次直接触发 `rc=56` 连接重置**（更像是代理进程限并发或上游风控主动 RST）；而从杭州联通直连过去，TTFB 中位数飙到 **4.41 秒**，下行仅 **0.07 Mbps**、上行 `0/110` 全挂，基本不可用。

### 3. SOCKS5 UDP 实测：未加购或标称支持均未跑通

用上面的 Python 脚本向两家代理发起标准的 SOCKS5 `UDP ASSOCIATE` 并发送 DNS 查询：两家在控制面上都顺利通过了认证并返回 `REP=0` 分配了中继端口，但实际发出的 UDP 包全部 **5 秒超时、没有任何回包**。

这里客观区分两类原因：
- **QuanticData** 属于**规格限制**：我下单时保持了默认的 `Not needed`，未额外加购 `UDP only` 选项；
- **IPRoyal** 则属于**与宣传不符**：官网明确标注静态 ISP 代理在 SOCKS5 下支持 TCP + UDP，但在我的实测链路上同样没有收到任何 UDP 回包。

---

## 五、给后来者的选型结论

跑完这 113 轮，再对照 NodeSeek 等社区的真实反馈，思路其实一下子就清晰了（以下均无任何 AFF / 推广利益相关）：

1. **别迷信新加坡「真家宽」**  
   新加坡宽带执行严格实名制（NRIC/FIN）且禁止转售，市面上散户能买到的所谓「新加坡住宅 / 双 ISP」，绝大多数是商宽、广播段或小众 ASN。如果只是为了 AI 工具、流媒体或稳定开发，看 **IP 纯净度 + 真实线路** 比纠结「家宽」二字实在得多。
2. **别拿 \$2–5/月 的纯 ISP 代理当高速通道**  
   这类产品的定位本来就是爬虫、防关联浏览器和低频 API，根本不保障持续带宽与长连接稳定性。要么像 QuanticData 一样硬限 2M，要么像 IPRoyal 一样频繁 `rc=56` 断流。
3. **想要稳跑 10 Mbps+ 和可控 UDP，老老实实买独立 VPS**  
   自己握着 root 权限装 `mihomo` 或 `sing-box`，TCP/UDP、路由、协议全都在自己手里：
   - **¥35–40/月档（偏联通方向）**：可以留意带 **AS4837** 优化的新加坡独立 IP KVM（如 ByteVirt SG Premium 4837，512M/500G/500Mbps 常见 \$15/季，折合约 ¥36/月，不过低配常缺货）；
   - **¥68–100/月档（月付试水）**：更看重原生 ISP 解锁可月付试丽萨主机（LisaHost，300M 起但无大陆专属优化）；更看重三网直连晚高峰稳可看 SharonVPS（AS4837 + CMI）；
   - **一条铁律**：小厂一律**先月付、别冲动年付**，下手前先拿测试 IP 查 ASN 风险分，并在晚高峰用自己的实际宽带跑一轮真实下载。
