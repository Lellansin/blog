---
title: "把散落 10 个平台的 375 篇技术文章收口到 Astro + Cloudflare：一次双语静态博客重构实录"
description: "记录我把从 2011 年以来散落在 WordPress、GitHub Pages、博客园、掘金、CNode、知乎、语雀、微信公众号、飞书文档与 B 站的 375 篇内容，统一收口到 Astro + Pagefind + Cloudflare Workers Static Assets 双语博客（lellansin.dev）的选型、多源迁移、Wayback Machine 老图抢救、样式踩坑与 SEO 全过程。"
date: 2026-12-25T14:25:00+08:00
permalink: "/2026/12/25/wordpress-to-astro-cloudflare-migration/"
lang: "zh"
translationKey: "wordpress-to-astro-cloudflare-migration"
categories: ["工程实践"]
tags: ["Astro", "Cloudflare", "WordPress", "SEO", "博客"]
---

最近突然想把断更了好几年的个人博客重新捡起来。

结果回头一盘点，好家伙——从 2011 年写第一篇技术笔记到现在，我的文章和视频居然散落在十个不同的地方：老本营 WordPress.com 里躺着 271 篇陈年教程和 457 条评论，GitHub Pages 的 Hexo 里放着后来写的几篇英文 AI 文章，博客园、掘金、CNode、知乎、语雀、微信公众号、飞书知识库和 B 站里还各自散着一堆不同年份的存货，连 GitHub 仓库里都沉着几套没整理出来的 RFC 译文和历年演讲资料。

一开始我只是想评估下「要不要把 WordPress 迁回自己的 VPS 自己维护」，顺手算了笔账，发现现在用纯静态方案 + Cloudflare 免费额度就能做到 **\$0 托管成本**、全球边缘分发、Git Push 自动上线。干脆一不做二不休，注册了新域名 **[lellansin.dev](https://lellansin.dev/)**，花了一整天把十几年攒下来的 **375 篇内容**彻底合流、清洗、去重、重新排版。

这篇文章就当一次完整的施工手记：聊聊为什么选这套架构、从 10 个平台往回搬数据时都踩了哪些奇葩坑、怎么用 Wayback Machine 把十年前失传的配图抢救回来，以及迁完之后修样式、调双语、做 301 和接 Google Search Console 的真实细节。

---

## 一、为什么选纯静态 + Cloudflare，而不是自建 VPS？

动工前我认真对比了三条路：

| 方案 | 年托管成本 | 维护负担 | 性能与稳定性 | SEO 可控度 |
| --- | --- | --- | --- | --- |
| 继续留在 WordPress.com 免费版 | \$0 | 低 | 一般，受限于平台套餐 | 低（无法自定义代码 / 301） |
| 自建 VPS 跑 WordPress | \$40–\$100+/年 | 高（升级 / 安全 / 备份 / DB） | 取决于机房与缓存 | 高 |
| **Astro + Cloudflare Workers Static Assets** | **\$0（仅域名费）** | **极低（Git Push 即发布）** | **全球边缘 CDN，毫秒级首包** | **极高** |

个人博客本质上是典型的「极低频写入、高频读取」场景。砍掉数据库和 PHP/Node 运行时之后，没有安全补丁焦虑、没有服务器宕机烦恼，Markdown 源文件全在自己 Git 仓库里，换平台也随时能拎包走人。

### 最终技术栈

- **域名注册**：Porkbun 购入 `lellansin.dev`（`.dev` 强制 HSTS/HTTPS，天生适合开发者个人站）
- **DNS 与 HTTPS**：托管至 Cloudflare，显式开启 **Always Use HTTPS**
- **静态生成器**：**Astro 5**（`output: "static"`，`trailingSlash: "always"`）
- **站内搜索**：**Pagefind**（构建时生成纯静态分片索引，原生支持 `zh-cn` 与 `en` 双语检索）
- **托管与 CI/CD**：**Cloudflare Workers Static Assets** + **Cloudflare Workers Builds**（监听 `Lellansin/blog` 的 `main` 分支，`npm run build` 后自动 `npx wrangler deploy`，约 50 秒生效）
- **评论系统**：历史 457 条 WordPress 评论静态归档渲染 + **Giscus**（基于 GitHub Discussions）

`wrangler.jsonc` 简洁到只有二十来行：

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "lellansin-blog",
  "compatibility_date": "2026-12-24",
  "routes": [
    {
      "pattern": "lellansin.dev",
      "custom_domain": true
    }
  ],
  "assets": {
    "directory": "./dist",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "404-page"
  },
  "observability": {
    "enabled": true,
    "traces": {
      "enabled": true
    }
  }
}
```

---

## 二、多平台数据大迁徙：从 10 个来源收口 375 篇内容的踩坑实录

原本以为只迁 WordPress + GitHub Pages 就结束了，结果顺藤摸瓜把早年和近几年的平台全翻了一遍。不同平台的数据结构、防盗链和接口脾气各不相同，这一圈跑下来踩的坑比搭框架本身有意思得多：

### 1. WordPress.com & GitHub Pages（主力底座）
- **历史格式清洗**：3.0 MB 的 WXR XML 导出后，用脚本批量处理了 **934 处 `[code]` 短代码**（转为 Shiki 静态高亮围栏代码块）、保留了老文章依赖的 `wpautop` 单换行（避免教程目录挤成一行）、通过两遍扫描重写了 **85 条 `/?p=ID`** 和 **90 条 `*.html`** 旧内链。
- **1:1 保留 Permalink & 归档评论**：严格保留 `/YYYY/MM/DD/<slug>/` 和 `/tutorials/...` 路径，并把 97 个页面下的 **457 条历史评论**导出为 `src/data/comments.json` 静态渲染，保留父子回复层级。
- **Astro 路由小坑**：旧分类名 `C/C++` 里的斜杠会直接打断 `[category]` 单段路由，通过 `slugifyTaxonomy()` 统一映射为 `c-cpp`、`c-sharp` 解决；另外有篇老文章的 `title: >-` 多行 YAML 把后面的 `date:` 和 `tags:` 一并吞了，手工修正后恢复。

### 2. 博客园（cnblogs）
- 先走了官方 SQLite 备份并逐篇查重，发现 45 篇已发布博文竟然全都已在早年同步过 WordPress。
- 于是直接在博客园发了一篇置顶迁移声明，并给全部 **45 篇旧文顶部补上了精确对应的新站链接**。
- **踩坑**：博客园更新接口不仅校验登录态，还要求从 `XSRF-TOKEN` Cookie 解码并带上 `x-xsrf-token` 请求头；另外有 2 篇 2012 年的老文章因为历史遗留的 `inSiteCandidate` / `inSiteHome` 标志位报 400，重置为 `false` 才顺利更新。

### 3. 掘金（Juejin）
- 迁回 2 篇 2023–2025 年的长文并把外链图本地化到 `public/images/`，同时在原文章底部补上新站反向引用并重新发布。
- **踩坑**：掘金草稿更新接口的 Go 后端严格要求 `tag_ids` 是字符串数组，直接传数字会触发反序列化报错，`.map(String)` 后通过。

### 4. CNode 社区
- 去重后迁回 **15 篇** Node.js 技术帖并本地化 **12 张图片**，再通过 `api.cnodejs.org` 给原帖补反向链接（注意新架构 API 域名是 `api.cnodejs.org` 而不是主站）。
- **踩坑**：有 4 篇老帖在调用更新接口时被服务端敏感词校验挡回（`HTTP 422`），其中甚至包含非常正常的技术词（如「节点」）。这里坚持不为了过审去篡改原文，其余 16 篇自动完成，4 篇留作手动在评论区补充。

### 5. 知乎专栏
- 14 篇专栏文章去重后新增迁入 **11 篇**，并把 **16 张 `zhimg.com` 图片**全部下载本地化，彻底摆脱防盗链风险。
- 通过浏览器编辑器逐篇在原文底部追加迁移声明并更新发布，完成 **13/14 篇**（其中一篇 Web 安全科普文因包含 `an.evil.site` 等示例域名，在知乎草稿接口返回 `HTTP 566`，同样保留原文未改动）。

### 6. 语雀（Yuque）
- 语雀里既有公开教程，也有私人笔记和早期草稿。迁移时做了严格的**隐私与内网审计**：跳过家庭、日记、面试筹备与第三方注册码等敏感文档；从 `Ubuntu 服务器初始化` 里删掉了内网 npm registry（`registry.npm.alibaba-inc.com`）并泛化了用户名。
- 最终脱敏并迁移 **27 篇**（Unix Makefile 10 篇、CMake 7 篇、Kotlin 8 篇、WebAssembly 与 Ubuntu 清单各 1 篇），通过解析语雀 Lake HTML 的 `<card name="codeblock">` 与 `<card name="image">` 还原出干净的代码高亮与本地图片。

### 7. 微信公众号（「Node地下铁」）
- 10 篇文章去重后新增迁入 **6 篇**，本地化 **10 张图片**；同时利用微信里保留的 `msg_source_url`，顺手给之前从知乎迁入的 2 篇译文补齐了英文原文链接。

### 8. 飞书知识库（Lark / `lark-cli`）
- 2025–2026 年的几篇 AI 工程深度笔记（Claude Code 原理分析、Cursor 效率实践、AiDD 2025 / AWS 2026 峰会纪要）原本写在飞书知识库里，通过 `lark-cli docs +fetch` 拉取正文、用 `wiki spaces get_node` 对齐精确创建时间戳。
- **画板与富文本兼容**：
  - 飞书画板（`<whiteboard token="...">`）通过 `lark-cli docs +media-download --type whiteboard` 导出高清图，套上白底圆角卡片 `.lark-whiteboard`，保证暗色模式下画板线条依然清晰；
  - 飞书多栏布局（`<grid><column>`）转为响应式两栏 `.lark-grid`（桌面两栏、手机单栏）。这里**踩了一个 CommonMark 规范坑**：原始 HTML `<div>` 块内部的 Markdown（如 `#### 标题`、`- 列表`）不会被 Markdown 引擎解析，必须提前用 `pandoc` 把 `.lark-col` 里的内容预编译成标准 HTML。
- **图片体积拦截与代码高亮**：飞书导出的 21 张大会现场原图 PNG 合计竟高达 **242 MB**，推送前及时拦截，用 macOS 自带 `sips` 批量压到 **8.3 MB**（减少 96.5%）；同时把飞书大写的代码块语言标签（`TypeScript` / `JavaScript` / `Plain`）统一转小写，消除 Shiki 警告。
- **严格脱敏**：自动审计并清除了文档中的内网域名、20 条企业内部飞书文档链接，以及面向内部团队的建议段落（改写为通用行业落地参考）。

### 9. GitHub 历史资产与演讲归档
- 把个人仓库里沉睡的 `Brotli-RFC-cn`（7 篇 RFC 7932 中文译本）、`cmake-doc-cn` 常用命令速查迁回博客，结合真实 PR diff 补写了 3 篇 2019–2023 年的开源演进复盘。
- 整理了历年 6 场公开技术演讲，单独做了 `/talks/` 归档页，并把 2017 年 QCon 北京的 50 页 PDF 幻灯片（2.2 MB，远低于 Cloudflare Workers Static Assets 单文件 25 MiB 上限）直接托管到 `public/slides/`。

### 10. Bilibili 历史教学视频联动
- 把 B 站创作中心里的 27 条投稿逐一对齐（跳过 2 条非技术向内容）：给 16 篇已有 C 语言 / Windows SDK 教程嵌入 16:9 响应式 B 站播放器，为其余 7 条无对应文章的投稿按原日期新建独立视频页，全部打上 `#Bilibili` 标签；同时在 B 站后台把 25 条视频简介里的旧链接批量更新为 `lellansin.dev` 精确地址（小坑：B 站新版编辑页表单是异步拉取的，必须等标题框加载出原内容再填简介提交，否则会静默校验失败）。

---

## 三、迁完之后才是真正修样式与抢救死链的开始

把 360 多篇文章塞进 Astro 只是第一步。实际一页页点开看，不同年代、不同编辑器留下的「历史伤疤」全冒了出来，这一轮集中修了四大类问题：

### 1. 全站 312 篇老文章的格式回归
批量扫描全站 Markdown 后，一次性修复了 63 个文件里的历史脏数据：
- **38 处** 早期博客园 `<div class="cnblogs_code">` 转成标准围栏代码块；
- **6 处** 裸露在正文里的 `// <![CDATA[ ... // ]]>` 补上 `javascript` 代码围栏；
- **224 行** 因为多缩进了 4 个空格、被 Markdown 误渲染成灰色代码块的中文正文段落；
- 8 篇早期 JS 滑动教程里散落在代码块外的演示 CSS 和被拉成双倍行距的 JS 代码；
- 清理了一批失效的早期视频外链（新浪视频、AcFun、旧 Bilibili 搜索页），把 C 语言教程视频统一更新到了现在的 B 站合集。

### 2. LaTeX 公式与 `$` 符号的误伤
翻到 2017 年那篇《牛顿二项式与 e 级数》时，发现当年用的是 WordPress 专属的 `$latex ... $` 语法。装上 `remark-math` + `rehype-katex` 后，**踩了一个意料之外的坑**：`remark-math` 默认开启单美元符号行内公式（`singleDollarTextMath: true`），结果把全站 `Makefile`、`jQuery`、`VS` 教程里的普通 `$` 符号全当成数学公式解析，瞬间冒出 47 条 `unicodeTextInMathMode` 警告！

解决办法很干脆：在 `astro.config.mjs` 里把 `singleDollarTextMath` 显式设为 `false`，只用 `$$ ... $$` 触发 KaTeX，同时给 `.prose .katex-display` 加上 `overflow-x: auto;` 防止移动端长公式撑破页面。

### 3. 微信公众号迁入后的二次排版美化
微信公众号的 HTML 转完 Markdown 后看着「能读，但不精致」，专门又做了一轮定向清理：
- **命令行 `--flag` 被变成破折号**：正文中裸写的 `--trace-event-categories` 被 SmartyPants 转换成了 `—trace-event-categories`，全部用反引号包裹为行内代码；
- **列表行距过宽**：微信段落转换后每条 `- ` 之间多了一行空行，导致 Markdown 把每个 `<li>` 都套上了 `<p>`，垂直间距翻倍，收紧空行后立刻清爽；
- **伪标题与错误高亮**：把 `**Core Dump**` 这类粗体伪标题升级为标准 `##` 标题，删掉微信自带的空粗体 `**\n**` 与冗余推荐卡片，把被误判成 `sql` / `nginx` 的 Node.js 命令块改回 `bash`。

### 4. CSS 优先级与界面克制化打磨
- **页头页脚紧贴正文的 CSS Bug**：`main` 上写的 `padding: 2.25rem 0 4rem;` 被后面同权重的 `.container { padding: 0 1.25rem; }` 盖掉了，导致留言板标题紧贴顶栏、首页「加载更多」按钮几乎压在 Footer 分割线上。改成 `main, main.container { flex: 1 0 auto; padding: 2.25rem 1.25rem 4rem; }` 彻底解决。
- **Header 与首页持续做减法**：
  - 砍掉首页重复的「文章列表 + `ZH / EN / 全部`」栏与英文页重复的 Featured 卡片网格；
  - 去掉 Header 品牌名旁边装饰性的 `.brand-dot`，把「搜索」从导航文字挪成右侧独立的放大镜 icon，并补上 X（Twitter）和 GitHub 图标；
  - 英文模式下通过 `.i18n-zh` 自动隐藏纯中文的「教程」菜单；`/archives/` 进入时默认跟随当前界面语言而不是展示全部；
  - 文章标题下方原本有一整块显眼的双语切换横幅，实际阅读时非常突兀，最后撤掉，改成 Footer 里一个克制的地球小图标（顶部右上角的 `EN / 中文` 按钮依然保持文章级联动跳转）。

### 5. 全站死链巡检与 Wayback Machine 老图抢救
把十几年文章都搬齐后，我跑了一轮全站链接巡检（1,029 条外链 + 全部站内路由），剔除知乎/GitHub/SourceForge 等反爬 `403`/`429` 误报后，把真正的死链分批解决：
- **零风险秒修（86 处）**：修复站内相对路径、把旧域名 `www.lellansin.com` 的教程/标签页批量重写为新站相对路径、将 Kotlin 教程里已关停的 `tpcg.io` 沙箱链接换成官方 Kotlin Playground、把 7 处失效的老软件安装包（`vc6_cn_setup.exe`、`wampserver2.2d` 等）替换为微软 / WampServer / FreeGLUT / Memcached 官方源。
- **用 Wayback Machine 抢救十年前的失传配图**：有 127 张 2012–2016 年传在早年自建站 `www.lellansin.com/wp-content/uploads/` 下的截图（WordPress.com 当年并未同步）外加 15 张已倒闭第三方图床的老图（`cnode.qiniudn.com`、`2cto.com`、`nshipster` S3）。直接拼接 Internet Archive 的原始文件回放接口：
  ```text
  https://web.archive.org/web/20160101000000id_/<原图完整URL>
  ```
  **实战踩坑**：一开始开了 6 个并发线程去拉，瞬间触发 Wayback Machine 限流，只抢回 2 张；改成**单线程 + 0.85 秒间隔 + 429 自动退避**，并对中文文件名做 percent-encoding 之后，零限流完整跑完 141 张图，最终从互联网历史快照里抢救回 **30 张 2012–2016 年原图**（共 3.0 MB），全部本地化保存进 `public/images/wayback-recovered/`，老教程的配图居然又活了过来。

---

## 四、双语架构、评论互通与旧站无损 301

### 双语与共享评论
- **自动识别 + `translationKey` 配对**：首次访问根据 `navigator.languages` 自动选 `zh` 或 `en`，手动切换后存入 `localStorage`。成对的双语文章共享相同的 `translationKey` 和 `date`；
- **Giscus 跨语言合并评论区**：对有 `translationKey` 的文章改用 `data-mapping="specific"` 与 `data-term="post:<translationKey>"`，中英文读者共享同一条 GitHub Discussion，不会各聊各的；
- **语言标签去噪 & 分语言 RSS**：通过 `html[data-ui-lang="zh"] .badge-lang-zh` 隐藏同语言冗余标签；Footer 的 `RSS` 链接按当前语言指向 `/zh/rss.xml` 或 `/en/rss.xml`（同时保留全量 `/rss.xml`）。

### 双旧站跳转
1. **`lellansin.wordpress.com` → `lellansin.dev`**：开启 WordPress.com 官方 **Site Redirect**（HK\$104/年），配合 Cloudflare 的 **Always Use HTTPS**，完整链路为 `https://lellansin.wordpress.com/...` → `301` → `http://lellansin.dev/...` → `301` → `https://lellansin.dev/...` → `200 OK`。
2. **`lellansin.github.io` → `lellansin.dev`**：原 Hexo 站点备份至 `legacy-hexo` 分支，`main` 分支替换为零依赖静态跳转脚本，为每个旧路径生成带精确 `canonical`、`meta refresh` 与 `location.replace()` 的跳转页及 `404.html` 兜底。

---

## 五、多语言 SEO、GEO 与 Google Search Console 接入

- **独立自指向 `canonical` + 双向 `hreflang`**：中英文副本各自自指向 `canonical`，再通过成对的 `hreflang="zh-Hans"`、`hreflang="en"` 和兜底的 `hreflang="x-default"`（指向英文版）相互关联，并补齐 `og:locale:alternate`。
- **结构化数据与 AI 检索友好**：输出 `WebSite` / `BlogPosting` / `BreadcrumbList` JSON-LD、`robots.txt`、`sitemap-index.xml` 以及 `llms.txt`。
- **Google Search Console 接入**：添加网域资源 `sc-domain:lellansin.dev`，在 Cloudflare 配置仅 DNS 的 `@ TXT` 验证记录，通过 `dig` 确认生效后提交 `sitemap-index.xml`（状态：**成功**）。

---

## 六、现在的日常写作体验

折腾完这一大圈，现在写博客的日常工作流已经缩减到三步：

1. 在 `src/content/posts/` 写 Markdown（双语文章配同一 `translationKey`）；
2. 本地 `npm run build`（约 1.8 秒完成 570+ 页构建与 Pagefind 中英文索引）；
3. `git push origin main`，Cloudflare Workers Builds 约 50 秒自动部署上线。

把从 2011 年写到 2026 年、散落在 8 个平台里的三百多篇文章真正收回到自己掌控的域名和 Git 仓库里，再把那些陈年排版坑一个个填平，过程虽然琐碎，但看到干净的归档时间线那一刻还是挺爽的。接下来，就可以安心写新东西了。
