# Lellansin's 冰森 / Lellansin's Blog (`lellansin.dev`)

Bilingual (`zh` / `en`) static technical blog built with **Astro** and deployed to **Cloudflare Workers Static Assets**.

## Features
- **Merged archive**: 271 migrated WordPress posts + 15 legacy pages + 457 archived comments + English AI essays from `lellansin.github.io`.
- **Browser-language-first i18n**: Automatically defaults to Chinese (`zh`) or English (`en`) based on `navigator.languages`, prioritizes matching articles, and provides dedicated SEO landing pages (`/zh/`, `/en/`) with `hreflang` metadata.
- **Zero-404 legacy URLs**: Preserves original `/YYYY/MM/DD/<slug>/` and `/tutorials/...` paths for seamless 301 redirects from `lellansin.wordpress.com`.
- **Full SEO & GEO**: Auto-generated `sitemap-index.xml`, `robots.txt`, `llms.txt`, `rss.xml` (`/zh/rss.xml`, `/en/rss.xml`), JSON-LD structured data, OpenGraph, and Pagefind static full-text search.

## Writing a New Post
Create a Markdown file in `src/content/posts/`:

```markdown
---
title: "Your Post Title"
description: "Short SEO summary"
date: 2026-12-24T18:00:00+08:00
permalink: "/2026/12/24/your-slug/"
lang: "zh" # or "en"
translationKey: "optional-shared-key-for-bilingual-pair"
categories: ["AI"]
tags: ["Agent"]
---

Your content here...
```

Push to `main` and Cloudflare Workers Builds automatically compiles and deploys to `https://lellansin.dev`.

## Local Commands
```bash
npm install
npm run dev
npm run build
npm run deploy
```
