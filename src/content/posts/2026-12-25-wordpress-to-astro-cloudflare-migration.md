---
title: "从 WordPress.com 与 GitHub Pages 迁移到 Astro + Cloudflare：一次完整的双语静态博客重构记录"
description: "完整记录将 2011 年以来沉淀的 271 篇 WordPress 博文、457 条历史评论和 GitHub Pages 英文文章，迁移重构为 Astro + Pagefind + Cloudflare Workers Static Assets 双语博客（lellansin.dev）的架构选型、数据清洗、301 重定向、多语言 SEO 与 GSC 接入全过程。"
date: 2026-12-25T14:25:00+08:00
permalink: "/2026/12/25/wordpress-to-astro-cloudflare-migration/"
lang: "zh"
translationKey: "wordpress-to-astro-cloudflare-migration"
categories: ["工程实践"]
tags: ["Astro", "Cloudflare", "WordPress", "SEO", "博客"]
---

从 2011 年起，我的技术文章分散在两个地方：

- **WordPress.com**（`lellansin.wordpress.com`）：271 篇已发布文章、15 个独立页面、457 条历史评论，以及大量 C/C++、Windows、Linux、Node.js 早年教程；
- **GitHub Pages / Hexo**（`lellansin.github.io`）：后期写的一些英文 AI 工程文章。

最近想把博客日常更新捡起来，顺便评估了一轮「要不要迁回自己的 VPS 维护」「直接用免费静态方案会不会更好」「旧链接如何无损 301 重定向」等问题。最终我把两边的数据彻底合并，以 **\$0 托管成本** 落到了新域名 **[lellansin.dev](https://lellansin.dev/)** 上。

这篇文章完整记录从域名、架构选型、数据清洗、评论方案、双语 SEO 到旧站跳转与 Google Search Console 接入的每一步细节和踩坑。

---

## 一、为什么选择纯静态 + Cloudflare 而不是自建 VPS？

在评估阶段，我主要对比了三种方案：

| 方案 | 年托管成本 | 维护负担 | 性能与稳定性 | SEO 可控度 |
| --- | --- | --- | --- | --- |
| 继续留在 WordPress.com 免费版 | \$0 | 低 | 一般，受限于平台套餐 | 低（无法自定义代码/301） |
| 自建 VPS 跑 WordPress | \$40–\$100+/年 | 高（升级/安全/备份/DB） | 取决于机房与缓存 | 高 |
| **Astro + Cloudflare Workers Static Assets** | **\$0（仅域名费）** | **极低（Git Push 即发布）** | **全球边缘 CDN，毫秒级首包** | **极高** |

对于个人技术博客来说，文章本质上是低频写入、高频读取的内容。纯静态站点没有数据库、没有 PHP/Node 运行时攻击面，配合 Cloudflare 的全球边缘网络，几乎可以做到「零运维、高可用、极致首屏」。

### 最终技术栈

- **域名注册**：Porkbun 购入 `lellansin.dev`（`.dev` 强制 HSTS/HTTPS，很适合开发者个人站）
- **DNS 与 HTTPS**：托管至 Cloudflare，开启 **Always Use HTTPS**
- **静态生成器**：**Astro 5**（`output: "static"`，`trailingSlash: "always"`）
- **站内搜索**：**Pagefind**（纯静态构建时索引，原生支持 `zh-cn` 和 `en` 双语分词检索）
- **托管与 CI/CD**：**Cloudflare Workers Static Assets** + **Cloudflare Workers Builds**（关联 GitHub `Lellansin/blog` 的 `main` 分支，`npm run build` 后自动 `npx wrangler deploy`，约 50 秒生效）
- **评论系统**：历史 457 条评论静态归档渲染 + **Giscus**（基于 GitHub Discussions）

`wrangler.jsonc` 非常精简：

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

## 二、两站数据合并与 WordPress 历史包袱清洗

把 WordPress WXR XML（约 3.0 MB）导出后，真正的难点不是「搬过来」，而是**清洗十几年积累的历史格式差异**。我写了一个迁移脚本，重点处理了以下 5 类问题：

1. **短代码转 Markdown 代码块**：把 934 处 WordPress `[code]` 短代码转换成标准围栏代码块，交给 Shiki 在构建时做静态高亮。
2. **保留 `wpautop` 换行语义**：旧文章（比如「教程」页的板书目录）大量依赖单换行 `\n` 分隔，CommonMark 默认会把单换行合并成一行。迁移时将其显式保留为 `<br />`，避免了目录挤成一坨。
3. **修复旧站内链**：用两遍扫描（ID 映射 + slug 映射）解析了 **85 条 `/?p=ID`** 和 **90 条 `*.html`** 历史内链，全部重写为新站点的精确路径。
4. **保留 1:1 Permalink 与分类清理**：严格保留旧文章 `/YYYY/MM/DD/<slug>/` 和 `/tutorials/...` 路径，确保后续 301 重定向一一命中；同时去掉冗余的 `Uncategorized` 默认分类。
5. **归档 457 条历史评论**：把 97 个页面下的 457 条已审核评论导出到 `src/data/comments.json`，在前端静态渲染并保留父子回复层级。

此外，还从 `Lellansin/lellansin.github.io` 导入了 2 篇英文 AI 文章、站长验证文件和 `favicon.ico`。合并整理完成后，站内共有 **278 篇文章**（273 篇中文、5 篇英文，其中 5 组 10 篇为中英双语成对文章）和 **15 个独立页面**。

### 顺手踩到的几个小坑

- **Astro 路由参数不能包含斜杠**：旧分类名 `C/C++` 会直接打断 `[category]` 单段路由。解决办法是增加 `slugifyTaxonomy()`，把 `C/C++` 转成 `c-cpp`、`C#` 转成 `c-sharp`。
- **老文章的多行 YAML Frontmatter 解析**：某篇英文文章的 `title: >-` 把后面的 `date:` 和 `tags:` 一并吞了进去，手工修正 frontmatter 后恢复正常。
- **本地 npm 与代理环境**：在仓库内放一份 `.npmrc` 固定 `registry=https://registry.npmjs.org`，避免被本机全局镜像配置干扰；Git 统一走 SSH 推送。

---

## 三、双语架构与评论互通设计

我希望博客同时服务中文和英文读者，但不想维护两套独立的网站或代码库。最终设计方案如下：

- **自动语言识别与持久化**：首次访问根据 `navigator.languages` 自动匹配 `zh` 或 `en`，用户手动切换后写入 `localStorage`。
- **`translationKey` 关联双语文章**：给同一篇文章的中英文版本设置相同的 `translationKey` 和 `date`：
  - 中文版：`/2026/12/25/<slug>/`（翻译自英文原文时放在 `/zh/...`）
  - 英文版：`/en/2026/12/25/<slug>/`
- **右上角 `EN / 中文` 联动跳转**：阅读双语文章时，点击顶部语言按钮会直接跳到对应的翻译版本，而不是只切换导航栏文案。
- **双语共用同一个 Giscus 评论区**：Giscus 默认按 `pathname` 映射 Discussion，会导致中英文评论割裂。针对设置了 `translationKey` 的文章，改用 `data-mapping="specific"` 和 `data-term="post:<translationKey>"`，两版天然共享同一条 GitHub Discussion。
- **界面去噪细节**：
  - 把早期「经典系列教程」卡片从首页挪到 `/tutorials/` 页，同时去掉了英文首页重复的 Featured 卡片网格；
  - 首页文章列表右上角的筛选按钮简写为 `ZH / EN / 全部`；
  - 通过 CSS 在中文界面自动隐藏文章上的「中文」标签，在英文界面自动隐藏 `EN / English` 标签，只在跨语言查看时保留标识；
  - 页脚 `RSS` 链接按当前界面语言自动指向 `/zh/rss.xml` 或 `/en/rss.xml`（同时保留全量双语源 `/rss.xml`）。

---

## 四、双旧站无损重定向

迁移最重要的事情之一是**不丢掉历史外链和搜索引擎权重**：

### 1. `lellansin.wordpress.com` → `lellansin.dev`

WordPress.com 免费版不支持直接配置 HTTP 301 重定向，最终开启了官方的 **Site Redirect**（HK\$104/年）。实测完整跳转链路为：

```text
https://lellansin.wordpress.com/2026/03/04/...
  → 301 → http://lellansin.dev/2026/03/04/...
  → 301 (Cloudflare Always Use HTTPS) → https://lellansin.dev/2026/03/04/...
  → 200 OK
```

顺便提醒一个容易漏掉的点：**Cloudflare 的 Always Use HTTPS 建议显式打开**。否则 WordPress 301 过来时如果落在 `http://`，不会自动升级为 `https://`。

### 2. `lellansin.github.io` → `lellansin.dev`

原 Hexo 博客完整备份到了 `Lellansin/lellansin.github.io` 的 `legacy-hexo` 分支，`main` 分支替换为一个零依赖的静态跳转构建脚本：为每个旧路径生成带精确 `<link rel="canonical">`、`<meta http-equiv="refresh">` 和 `location.replace()` 的 HTML 页面，外加 `404.html` 兜底跳转。

---

## 五、多语言 SEO、GEO 与 Google Search Console 接入

静态博客在 SEO 上有一个巨大的优势：所有标签都在构建时确定，干净可控。本次完整配置了：

- **独立自指向 `canonical` + 双向 `hreflang`**：中英文副本**绝对不能**把 `canonical` 指向同一个 URL（否则搜索引擎会丢弃另一语言版本）。正确做法是各自自指向 `canonical`，再通过成对的 `hreflang="zh-Hans"`、`hreflang="en"` 和兜底的 `hreflang="x-default"`（指向英文版）相互关联，同时补齐 `og:locale:alternate`。
- **结构化数据与 AI 索引友好**：全站输出 `WebSite` / `BlogPosting` / `BreadcrumbList` JSON-LD、`robots.txt`、`sitemap-index.xml` 以及面向 AI 检索的 `llms.txt`。
- **Google Search Console 域名资源接入**：
  1. 在 GSC 添加网域资源 `sc-domain:lellansin.dev`（自动覆盖所有子域与协议）；
  2. 在 Cloudflare DNS 添加一条仅 DNS 的 `@ TXT` 验证记录，通过 `dig @8.8.8.8` / `dig @1.1.1.1` 确认解析生效；
  3. 完成所有权验证后，提交 `https://lellansin.dev/sitemap-index.xml`，状态显示 **成功**。

---

## 六、后续日常写作与维护

现在整个博客的发布流已经极度轻量：

1. 在 `src/content/posts/` 新建 Markdown 文件（双语文章成对设置相同的 `translationKey` 和 `date`）；
2. 本地执行 `npm run build`（自动完成 Astro 静态构建与 Pagefind 中英文索引）；
3. `git push origin main`，Cloudflare Workers Builds 约 50 秒后自动上线。

对于从 2011 年就开始写的老博客来说，能把分散在两个平台、跨度十几年的技术沉淀统一收口到一个自己完全掌控、成本几乎为零、加载飞快的双语静态站点里，还是很有满足感的。接下来就可以安心把新的文章慢慢补回来了。
