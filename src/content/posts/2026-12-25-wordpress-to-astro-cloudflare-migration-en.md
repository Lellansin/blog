---
title: "Unifying 375 Posts from 10 Platforms into an Astro + Cloudflare Bilingual Static Blog"
description: "How I consolidated 375 posts and videos scattered across WordPress, GitHub Pages, cnblogs, Juejin, CNode, Zhihu, Yuque, WeChat, Lark Wiki, and Bilibili into a free, bilingual Astro + Pagefind + Cloudflare Workers Static Assets blog (lellansin.dev) — including Wayback Machine image recovery and every styling gotcha along the way."
date: 2026-12-25T14:25:00+08:00
permalink: "/en/2026/12/25/wordpress-to-astro-cloudflare-migration/"
lang: "en"
translationKey: "wordpress-to-astro-cloudflare-migration"
categories: ["Engineering"]
tags: ["Astro", "Cloudflare", "WordPress", "SEO", "Blog"]
---

Recently I decided it was time to dust off my personal blog and start writing regularly again.

When I actually took inventory, though, I realized my writing and tutorials since 2011 were scattered across ten different platforms: 271 legacy tutorials and 457 comments on WordPress.com, newer English AI essays on GitHub Pages (Hexo), plus years of content spread across cnblogs, Juejin, CNode, Zhihu, Yuque, WeChat Official Accounts, Lark Wiki, Bilibili, and a few forgotten RFC translations sitting inside GitHub repos.

What started as a simple question — *"Should I move WordPress onto my own VPS?"* — turned into a full-day consolidation project. I registered **[lellansin.dev](https://lellansin.dev/)**, moved everything to **Astro + Cloudflare Workers Static Assets** at **\$0 hosting cost**, and unified **375 posts** into one clean, bilingual static site.

Here is the real build log: why I chose this stack, the quirks I hit pulling content out of ten different platforms, how I rescued decade-old missing images from the Wayback Machine, and all the post-migration formatting, LaTeX, and CSS bugs that only showed up after everything went live.

---

## 1. Why Static + Cloudflare Instead of a Self-Hosted VPS?

I compared three realistic options:

| Option | Annual Hosting | Maintenance | Performance & Reliability | SEO Control |
| --- | --- | --- | --- | --- |
| Stay on free WordPress.com | \$0 | Low | Moderate, plan-limited | Low (no custom code / 301) |
| Self-hosted VPS + WordPress | \$40–\$100+/yr | High (updates, security, DB backups) | Depends on region & caching | High |
| **Astro + Cloudflare Workers Static Assets** | **\$0 (domain only)** | **Minimal (git push to deploy)** | **Global edge CDN** | **Full control** |

A personal engineering blog is fundamentally low-write, high-read content. Dropping the database and server runtime removes an entire class of maintenance and security overhead, keeps every article as plain Markdown in Git, and serves pages from Cloudflare's global edge.

### Final Stack

- **Domain**: `lellansin.dev` registered on Porkbun (`.dev` enforces HSTS/HTTPS by default)
- **DNS & HTTPS**: Cloudflare DNS with **Always Use HTTPS** enabled
- **Framework**: **Astro 5** (`output: "static"`, `trailingSlash: "always"`)
- **Search**: **Pagefind** (build-time static index supporting both `zh-cn` and `en`)
- **Hosting & CI/CD**: **Cloudflare Workers Static Assets** + **Cloudflare Workers Builds** connected to `Lellansin/blog` on `main` (`npm run build` → `npx wrangler deploy`, ~50s end-to-end)
- **Comments**: 457 historical WordPress comments rendered statically + **Giscus** (GitHub Discussions)

The entire `wrangler.jsonc` fits in ~20 lines:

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

## 2. Consolidating 375 Posts Across 10 Sources (and Every Platform Quirk)

Migrating WordPress + GitHub Pages was only the beginning. Once I started pulling back older pieces from Chinese developer platforms and personal notes, every source came with its own data format and API quirks:

### WordPress.com & GitHub Pages (The Foundation)
- Exported the ~3.0 MB WordPress WXR XML and normalized over a decade of formatting: converted **934 `[code]` shortcodes** into Shiki-highlighted fenced blocks, preserved `wpautop` single-newline formatting as explicit `<br />` where needed, rewrote **85 `/?p=ID`** and **90 `*.html`** internal links via a two-pass resolver, preserved 1:1 permalinks, and archived **457 approved comments** across 97 paths into `src/data/comments.json`.
- **Astro gotchas**: Legacy category names containing slashes (`C/C++`) broke single-segment `[category]` routes until mapped via `slugifyTaxonomy()` (`c-cpp`, `c-sharp`); a folded multiline YAML `title: >-` in an imported post silently swallowed its `date:` and `tags:` keys.

### cnblogs
- Deduplicated all 45 published posts (all 45 already existed via early WordPress syncs), published a pinned migration notice, and prepended exact `lellansin.dev` backlinks to all 45 posts.
- **Gotchas**: The edit endpoint requires decoding `XSRF-TOKEN` from cookies into an `x-xsrf-token` header; two 2012 posts failed with HTTP 400 until legacy `inSiteCandidate` and `inSiteHome` flags were cleared.

### Juejin
- Migrated 2 newer long-form posts (localizing diagrams to `public/images/`) and appended `lellansin.dev` backlinks to the originals.
- **Gotcha**: The Go backend for draft updates rejects numeric `tag_ids` and requires `.map(String)`.

### CNode
- Migrated **15** technical topics and localized **12** images, then added backlinks to 16/20 originals via `api.cnodejs.org`.
- **Gotcha**: 4 older posts hit `HTTP 422` on CNode's server-side content filter (false positives on ordinary technical terms); rather than altering historical prose, I left those 4 untouched for manual comment notes.

### Zhihu
- Deduplicated 14 column posts, migrated **11 new articles**, and localized **16 `zhimg.com` images**. Updated 13/14 originals with bottom migration notices (1 web-security post containing example phishing domains like `an.evil.site` returned `HTTP 566` on Zhihu's draft save endpoint).

### Yuque
- Audited personal knowledge bases strictly for privacy: skipped family, diary, interview-prep, and sensitive notes, scrubbed an internal npm registry URL (`registry.npm.alibaba-inc.com`) and personal username from a server setup checklist, and converted **27 clean technical guides** (Makefile, CMake, Kotlin, WebAssembly, Ubuntu setup) from Lake HTML `<card>` nodes into clean Markdown with localized images.

### Lark Wiki (`lark-cli`)
- Pulled 4 newer 2025–2026 AI engineering deep dives (Claude Code architecture, Cursor practices, AiDD 2025 & AWS Summit 2026 notes) via `lark-cli docs +fetch` and matched exact original creation timestamps from `wiki spaces get_node`.
- **Whiteboards & rich-text compatibility**: Exported all 5 Lark whiteboards (`<whiteboard token="...">`) with `lark-cli docs +media-download --type whiteboard` into white-canvas `.lark-whiteboard` cards so diagrams stay legible in dark mode. Converted `<grid><column>` two-column layouts into responsive `.lark-grid` blocks — and hit a classic **CommonMark gotcha**: raw HTML `<div>` blocks suppress inner Markdown parsing (`####` headings and `-` lists rendered as raw text), fixed by pre-rendering `.lark-col` inner Markdown to HTML via `pandoc`.
- **Image size & Shiki hygiene**: Caught 21 uncompressed conference PNGs totaling **242 MB** right before pushing and batch-compressed them to **8.3 MB** (-96.5%) with `sips`; lowercased Lark's capitalized code-fence langs (`TypeScript`, `JavaScript`, `Plain`) so Shiki builds with zero warnings.
- **Strict sanitization**: Stripped internal enterprise domains, 20 internal Lark doc links, and company-specific team recommendations (generalizing them into neutral engineering takeaways).

### WeChat Official Account & GitHub Assets
- Deduplicated 10 WeChat posts → migrated **6 new articles** with **10 localized images**, and recovered original English source links for 2 earlier translations.
- Brought in `Lellansin/Brotli-RFC-cn` (7 RFC 7932 translation chapters), `cmake-doc-cn` command references, 3 deep-dive PR retrospectives (`Midway Serverless`, `rsocket-js`, `node-scanf`), and a dedicated `/talks/` archive hosting my 50-page QCon Beijing 2017 PDF slide deck (`public/slides/`, 2.2 MB — well under Cloudflare's 25 MiB static asset limit).

### Bilibili Video Tutorials
- Matched 25 technical submissions from Bilibili Creator Center (skipping 2 off-topic uploads): embedded responsive 16:9 Bilibili players into 16 existing C and Windows SDK tutorials, created 7 dated standalone video posts for the rest (all tagged `#Bilibili`), and updated 25 video descriptions on Bilibili to point to their exact `lellansin.dev` URLs.

---

## 3. Post-Migration Cleanup & Wayback Machine Recovery

Getting all 360+ posts to build was only half the job. Actually clicking through pages across 15 years of content surfaced four big categories of visual and formatting bugs:

1. **Site-wide formatting regression pass (63 files fixed)**: Converted **38** legacy `<div class="cnblogs_code">` blocks into fenced code blocks, wrapped **6** raw `// <![CDATA[ ... // ]]>` snippets in `javascript` fences, dedented **224** accidentally indented CJK prose lines that Markdown rendered as code blocks, cleaned double-spaced JS demos and unwrapped CSS in an 8-part slider tutorial, and pruned dead 2012 video links.
2. **LaTeX math vs. literal `$` signs**: Enabling `remark-math` + `rehype-katex` fixed legacy `$latex ... $` formulas, but its default `singleDollarTextMath: true` misparsed ordinary `$` symbols in `Makefile`, `jQuery`, and `VS` posts (triggering 47 `unicodeTextInMathMode` warnings). Setting `singleDollarTextMath: false` and using `$$ ... $$` eliminated every false positive, with `overflow-x: auto` on `.katex-display` for mobile.
3. **WeChat typography pass**: Bare CLI flags like `--trace-event-categories` were turned into em-dashes (`—trace-event-categories`) by SmartyPants until wrapped in backticks; loose blank lines between bullet items doubled list spacing; bold pseudo-headings (`**Core Dump**`) were promoted to real `##` headings; misclassified `sql`/`nginx` code fences were fixed to `bash`.
4. **CSS specificity and UI restraint**:
   - `.container { padding: 0 1.25rem; }` was overriding `main { padding: 2.25rem 0 4rem; }`, causing content to collide with the sticky header and footer — fixed with `main, main.container`.
   - Removed the decorative `.brand-dot` and redundant homepage filter bar, moved Search into a compact header icon alongside X and GitHub, hid the Chinese-only `Tutorials` link in English mode, and made `/archives/` default to the active UI language.
   - Replaced the jarring full-width translation banner below article titles with a subtle globe icon in the footer (while keeping the top-right `EN / 中文` toggle linked directly to translated counterparts).

5. **Site-wide broken link audit & Wayback Machine image recovery**:
   - Audited 1,029 unique external URLs plus every internal route. Filtering out bot-blocking `403`/`429` false positives, I fixed 86 broken links in one pass (intra-page CMake anchors, legacy `www.lellansin.com` routes, dead `tpcg.io` Kotlin sandboxes → Kotlin Playground, outdated `ElemeFE/node-interview` paths, and 7 dead `.exe`/`.zip` downloads replaced with official Microsoft/WampServer/FreeGLUT/Memcached pages).
   - For 141 dead 2012–2016 images (127 from the expired `www.lellansin.com/wp-content/uploads/` domain that WordPress.com never mirrored, plus 14 from defunct third-party hosts like `cnode.qiniudn.com`, `2cto.com`, and `nshipster` S3), I queried Internet Archive's raw replay endpoint:
     ```text
     https://web.archive.org/web/20160101000000id_/<original-image-url>
     ```
     **Key lesson**: running 6 concurrent threads immediately triggered Wayback Machine rate limiting and missed almost everything. Switching to a **single-threaded sequential loop with a 0.85s delay, 429 backoff, and percent-encoded CJK paths** hit zero rate limits and rescued **30 original 2012–2016 images** (3.0 MB total), now safely localized under `public/images/wayback-recovered/`.

---

## 4. Bilingual UX, Shared Comments, and Lossless Redirects

- **Paired articles & unified Giscus threads**: Bilingual twins share the same `translationKey` and `date`. Switching Giscus to `data-mapping="specific"` with `data-term="post:<translationKey>"` keeps Chinese and English readers in a single GitHub Discussion.
- **Language-aware chrome**: Redundant language badges hide automatically in their own UI mode (`html[data-ui-lang="zh"] .badge-lang-zh`), and the footer `RSS` link points to `/zh/rss.xml` or `/en/rss.xml` while keeping `/rss.xml` as the combined feed.
- **Legacy 301 redirects**: Enabled WordPress.com **Site Redirect** (HK\$104/yr) paired with Cloudflare **Always Use HTTPS** for `lellansin.wordpress.com`, and replaced `lellansin.github.io`'s `main` branch with a zero-dependency static redirect generator (archiving Hexo on `legacy-hexo`).

---

## 5. Multilingual SEO, GEO, and Google Search Console

- **Self-referencing `canonical` + mutual `hreflang`**: Each language edition points `canonical` to itself, declares paired `hreflang="zh-Hans"`, `hreflang="en"`, and fallback `hreflang="x-default"` (pointing to English), and emits `og:locale:alternate`.
- **Structured data & AI discoverability**: Outputs `WebSite`, `BlogPosting`, and `BreadcrumbList` JSON-LD, `robots.txt`, `sitemap-index.xml`, and `llms.txt`.
- **Google Search Console**: Verified `sc-domain:lellansin.dev` via a DNS-only `@ TXT` record in Cloudflare and submitted `https://lellansin.dev/sitemap-index.xml` (**Success**).

---

## 6. Day-to-Day Publishing Now

Publishing a new post takes three steps:

1. Add Markdown file(s) under `src/content/posts/` (matching `translationKey` for bilingual pairs);
2. Run `npm run build` (~1.8s for 570+ pages + Pagefind bilingual indexing);
3. `git push origin main` — Cloudflare Workers Builds deploys in ~50 seconds.

Pulling 15 years of writing out of eight platforms into one fast, zero-maintenance repo I completely own — and finally fixing all the old formatting scars — was tedious in parts, but seeing the clean archive timeline come together makes it completely worth it. Now it's time to write new things.
