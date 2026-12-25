---
title: "Migrating from WordPress.com and GitHub Pages to Astro + Cloudflare: Building a Bilingual Static Blog"
description: "A complete walkthrough of unifying 271 WordPress posts, 457 archived comments, and GitHub Pages English articles into a free, bilingual static blog on Astro, Pagefind, and Cloudflare Workers Static Assets (lellansin.dev)."
date: 2026-12-25T14:25:00+08:00
permalink: "/en/2026/12/25/wordpress-to-astro-cloudflare-migration/"
lang: "en"
translationKey: "wordpress-to-astro-cloudflare-migration"
categories: ["Engineering"]
tags: ["Astro", "Cloudflare", "WordPress", "SEO", "Blog"]
---

Since 2011, my technical writing had been split across two different platforms:

- **WordPress.com** (`lellansin.wordpress.com`): 271 published posts, 15 standalone pages, 457 approved comments, and years of C/C++, Windows, Linux, and Node.js tutorials;
- **GitHub Pages / Hexo** (`lellansin.github.io`): newer English essays focused on AI engineering.

When I decided to start writing regularly again, I evaluated whether to move everything onto a self-hosted VPS or rebuild it as a modern static site. In the end, I merged both sites into a single bilingual blog on **[lellansin.dev](https://lellansin.dev/)** with **\$0 hosting cost**.

This post documents the full migration — architecture choices, data cleanup, comment continuity, bilingual SEO, legacy 301 redirects, and Google Search Console setup.

---

## 1. Why Static + Cloudflare Instead of a Self-Hosted VPS?

I compared three realistic options:

| Option | Annual Hosting | Maintenance | Performance & Reliability | SEO Control |
| --- | --- | --- | --- | --- |
| Stay on free WordPress.com | \$0 | Low | Moderate, plan-limited | Low (no custom code / 301) |
| Self-hosted VPS + WordPress | \$40–\$100+/yr | High (updates, security, DB backups) | Depends on region & caching | High |
| **Astro + Cloudflare Workers Static Assets** | **\$0 (domain only)** | **Minimal (git push to deploy)** | **Global edge CDN** | **Full control** |

A personal engineering blog is fundamentally low-write, high-read content. Removing the database and server runtime eliminates an entire class of maintenance and security overhead while delivering near-instant responses from Cloudflare's edge.

### Final Stack

- **Domain**: `lellansin.dev` registered on Porkbun (`.dev` enforces HSTS/HTTPS by default)
- **DNS & HTTPS**: Cloudflare DNS with **Always Use HTTPS** enabled
- **Framework**: **Astro 5** (`output: "static"`, `trailingSlash: "always"`)
- **Search**: **Pagefind** (build-time static index supporting both `zh-cn` and `en`)
- **Hosting & CI/CD**: **Cloudflare Workers Static Assets** + **Cloudflare Workers Builds** connected to `Lellansin/blog` on `main` (`npm run build` → `npx wrangler deploy`, ~50s end-to-end)
- **Comments**: 457 historical WordPress comments rendered statically + **Giscus** (GitHub Discussions)

The entire `wrangler.jsonc` fits in a few lines:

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

## 2. Merging Two Sites and Cleaning Up WordPress Legacy Data

After exporting the WordPress WXR XML (~3.0 MB), the real challenge wasn't importing files — it was **normalizing over a decade of formatting quirks**. A custom migration script handled five main tasks:

1. **Shortcodes to fenced code blocks**: Converted 934 legacy `[code]` shortcodes into standard Markdown code fences highlighted statically by Shiki.
2. **Preserving `wpautop` line breaks**: Older posts (like tutorial indexes) relied on single `\n` newlines that CommonMark collapses into a single line. Converting them to explicit `<br />` tags kept lists readable.
3. **Rewriting internal legacy links**: A two-pass resolver (by post ID and slug) mapped **85 `/?p=ID` links** and **90 `*.html` links** to their exact new routes.
4. **1:1 permalink preservation**: Existing `/YYYY/MM/DD/<slug>/` and `/tutorials/...` URLs stayed untouched so redirects resolve cleanly, while redundant `Uncategorized` tags were stripped.
5. **Static comment archiving**: Exported 457 approved comments across 97 paths into `src/data/comments.json`, rendered statically with parent-child threading preserved.

I also imported the two existing English AI posts, verification files, and `favicon.ico` from `Lellansin/lellansin.github.io`. The unified repo now holds **278 posts** (273 Chinese, 5 English, including 5 bilingual pairs) and **15 standalone pages**.

### Notable Gotchas

- **Slashes in Astro route params**: The legacy category `C/C++` broke single-segment `[category]` routing. Adding a `slugifyTaxonomy()` helper mapped `C/C++` to `c-cpp` and `C#` to `c-sharp`.
- **Multiline YAML frontmatter**: A folded `title: >-` field in an imported post accidentally swallowed the `date:` and `tags:` keys; cleaning up the frontmatter fixed it immediately.
- **Registry and proxy hygiene**: Pinning `registry=https://registry.npmjs.org` in a repo-level `.npmrc` avoided conflicts with global mirror configs, and using SSH for `git push` bypassed local HTTPS proxy timeouts.

---

## 3. Bilingual UX and Shared Comments

I wanted first-class support for both Chinese and English readers without maintaining two separate blogs:

- **Automatic language detection**: Picks `zh` or `en` from `navigator.languages` on first visit and persists manual choices in `localStorage`.
- **Paired articles via `translationKey`**: Bilingual twins share the same `translationKey` and `date`:
  - Chinese edition: `/2026/12/25/<slug>/` (or `/zh/...` when translating an English original)
  - English edition: `/en/2026/12/25/<slug>/`
- **Navbar switcher follows the article**: Clicking the top-right `EN / 中文` button on a bilingual post jumps directly to the translated counterpart instead of only changing UI labels.
- **Unified Giscus discussion threads**: Default `pathname` mapping splits comments between languages. For posts with a `translationKey`, switching to `data-mapping="specific"` with `data-term="post:<translationKey>"` merges both editions into a single GitHub Discussion.
- **Small UI refinements**:
  - Moved the classic tutorial series cards off the homepage into `/tutorials/` and removed the duplicate Featured English card grid;
  - Shortened homepage language filter tabs to `ZH / EN / All`;
  - Hidden redundant `中文` badges in Chinese mode and `EN / English` badges in English mode via CSS (`html[data-ui-lang=...]`), keeping them visible only when browsing cross-language;
  - Routed the footer `RSS` link to `/zh/rss.xml` or `/en/rss.xml` based on the active UI language (while keeping `/rss.xml` as the combined bilingual feed).

---

## 4. Lossless Redirects from Both Legacy Domains

Preserving inbound links and search equity was a non-negotiable requirement:

### `lellansin.wordpress.com` → `lellansin.dev`

Free WordPress.com sites don't allow custom 301 rules, so I enabled WordPress.com's **Site Redirect** (HK\$104/year). The live redirect chain verifies cleanly:

```text
https://lellansin.wordpress.com/2026/03/04/...
  → 301 → http://lellansin.dev/2026/03/04/...
  → 301 (Cloudflare Always Use HTTPS) → https://lellansin.dev/2026/03/04/...
  → 200 OK
```

One easy gotcha: make sure **Always Use HTTPS** is enabled in Cloudflare so redirects landing on `http://` immediately upgrade to `https://`.

### `lellansin.github.io` → `lellansin.dev`

The original Hexo site is archived on the `legacy-hexo` branch of `Lellansin/lellansin.github.io`. The `main` branch now runs a zero-dependency static redirect builder that emits exact-path HTML pages with `<link rel="canonical">`, `<meta http-equiv="refresh">`, and `location.replace()`, plus a catch-all `404.html`.

---

## 5. Multilingual SEO, GEO, and Google Search Console

Static generation makes SEO metadata deterministic and easy to audit:

- **Self-referencing `canonical` + mutual `hreflang`**: Never point two language editions to the same `canonical` URL, or search engines will drop the translated copy. Each edition points `canonical` to itself, declares paired `hreflang="zh-Hans"`, `hreflang="en"`, and fallback `hreflang="x-default"` (pointing to English), and includes `og:locale:alternate`.
- **Structured data & AI discoverability**: Outputs `WebSite`, `BlogPosting`, and `BreadcrumbList` JSON-LD, `robots.txt`, `sitemap-index.xml`, and `llms.txt`.
- **Google Search Console**:
  1. Added a Domain property (`sc-domain:lellansin.dev`) covering all subdomains and protocols;
  2. Added a DNS-only `@ TXT` verification record in Cloudflare and confirmed propagation via `dig @8.8.8.8` / `dig @1.1.1.1`;
  3. Verified ownership and submitted `https://lellansin.dev/sitemap-index.xml`, which immediately reported **Success**.

---

## 6. Day-to-Day Publishing Workflow

Publishing now takes three steps:

1. Add Markdown file(s) under `src/content/posts/` (pairing bilingual editions with matching `translationKey` and `date`);
2. Run `npm run build` locally (Astro static build + Pagefind bilingual indexing);
3. `git push origin main` — Cloudflare Workers Builds deploys the update in ~50 seconds.

Consolidating more than a decade of writing from two platforms into a fast, zero-maintenance bilingual site I fully own feels like the right foundation for the next stretch of writing.
