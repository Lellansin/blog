import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://lellansin.dev';
const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function slugifyTaxonomy(name) {
  return name
    .trim()
    .replace(/c\/c\+\+/gi, 'c-cpp')
    .replace(/c#/gi, 'c-sharp')
    .replace(/\+\+/g, 'pp')
    .replace(/[\/\\#?%]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function toCanonicalUrl(permalink) {
  let clean = permalink.trim();
  if (!clean.startsWith('/')) clean = '/' + clean;
  if (!clean.endsWith('/')) clean += '/';
  return new URL(clean, SITE_URL).href;
}

function unquote(val) {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function parseYamlArray(fm, key) {
  // Inline array: categories: ["AI", "工程实践"] or categories: [AI, 工程实践]
  const inline = fm.match(new RegExp(`^${key}:\\s*\\[(.*)\\]\\s*$`, 'm'));
  if (inline) {
    const inner = inline[1].trim();
    if (!inner) return [];
    return inner
      .split(',')
      .map((item) => unquote(item))
      .filter(Boolean);
  }
  // Block array:
  // categories:
  //   - AI
  const block = fm.match(new RegExp(`^${key}:\\s*\\n((?:[ \\t]+-\\s+.*\\n?)+)`, 'm'));
  if (block) {
    return block[1]
      .split('\n')
      .map((line) => line.replace(/^[ \t]+-\s+/, '').trim())
      .map(unquote)
      .filter(Boolean);
  }
  return [];
}

function parseFrontmatter(content) {
  const match = content.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!match) return null;
  const fm = match[1];
  const getScalar = (key) => {
    const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
    return m ? unquote(m[1]) : undefined;
  };
  const draftRaw = getScalar('draft');
  return {
    permalink: getScalar('permalink'),
    date: getScalar('date'),
    updated: getScalar('updated'),
    lang: getScalar('lang') || 'zh',
    translationKey: getScalar('translationKey'),
    draft: draftRaw === 'true',
    categories: parseYamlArray(fm, 'categories'),
    tags: parseYamlArray(fm, 'tags'),
  };
}

function toIsoDate(raw) {
  if (!raw) return undefined;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString();
}

function maxIso(a, b) {
  if (!a) return b;
  if (!b) return a;
  return a >= b ? a : b;
}

function buildSitemapMeta() {
  const lastmodMap = new Map();
  const linksMap = new Map();
  const categoryPostSets = new Map();

  const updateMax = (url, iso) => {
    if (!iso) return;
    lastmodMap.set(url, maxIso(lastmodMap.get(url), iso));
  };

  const postsDir = path.join(ROOT_DIR, 'src/content/posts');
  const pagesDir = path.join(ROOT_DIR, 'src/content/pages');

  const translationGroups = new Map();
  let latestAll = undefined;
  let latestZh = undefined;
  let latestEn = undefined;
  let latestTalks = undefined;
  let latestTutorials = undefined;

  if (fs.existsSync(postsDir)) {
    for (const file of fs.readdirSync(postsDir)) {
      if (!file.endsWith('.md')) continue;
      const meta = parseFrontmatter(fs.readFileSync(path.join(postsDir, file), 'utf-8'));
      if (!meta || meta.draft || !meta.permalink) continue;

      const url = toCanonicalUrl(meta.permalink);
      const iso = toIsoDate(meta.updated || meta.date);
      if (iso) {
        lastmodMap.set(url, iso);
        latestAll = maxIso(latestAll, iso);
        if (meta.lang === 'en') {
          latestEn = maxIso(latestEn, iso);
        } else {
          latestZh = maxIso(latestZh, iso);
        }
        if (meta.categories.some((c) => c === '演讲' || c.toLowerCase() === 'talks')) {
          latestTalks = maxIso(latestTalks, iso);
        }
        if (meta.categories.some((c) => c.includes('教程'))) {
          latestTutorials = maxIso(latestTutorials, iso);
        }
        for (const cat of meta.categories) {
          const catUrl = toCanonicalUrl(`/category/${slugifyTaxonomy(cat)}/`);
          updateMax(catUrl, iso);
          const set = categoryPostSets.get(catUrl) || new Set();
          set.add(url);
          categoryPostSets.set(catUrl, set);
        }
        for (const tag of meta.tags) {
          updateMax(toCanonicalUrl(`/tag/${slugifyTaxonomy(tag)}/`), iso);
        }
      }

      if (meta.translationKey) {
        const list = translationGroups.get(meta.translationKey) || [];
        list.push({ lang: meta.lang, url });
        translationGroups.set(meta.translationKey, list);
      }
    }
  }

  if (fs.existsSync(pagesDir)) {
    for (const file of fs.readdirSync(pagesDir)) {
      if (!file.endsWith('.md')) continue;
      const meta = parseFrontmatter(fs.readFileSync(path.join(pagesDir, file), 'utf-8'));
      if (!meta || meta.draft || !meta.permalink) continue;
      const url = toCanonicalUrl(meta.permalink);
      const iso = toIsoDate(meta.updated || meta.date);
      if (iso) {
        lastmodMap.set(url, iso);
        if (meta.permalink.startsWith('/tutorials/') || meta.permalink === '/node-js-tutorial/') {
          latestTutorials = maxIso(latestTutorials, iso);
        }
      }
    }
  }

  // Listing / hub pages lastmod
  updateMax(`${SITE_URL}/`, latestAll);
  updateMax(`${SITE_URL}/archives/`, latestAll);
  updateMax(`${SITE_URL}/categories/`, latestAll);
  updateMax(`${SITE_URL}/zh/`, latestZh || latestAll);
  updateMax(`${SITE_URL}/en/`, latestEn || latestAll);
  updateMax(`${SITE_URL}/talks/`, latestTalks || latestAll);
  updateMax(`${SITE_URL}/tutorials/`, latestTutorials || latestAll);

  // Home / language hub hreflang links (matches HTML <link rel="alternate"> exactly)
  const homeLinks = [
    { lang: 'zh-Hans', url: `${SITE_URL}/zh/` },
    { lang: 'en', url: `${SITE_URL}/en/` },
    { lang: 'x-default', url: `${SITE_URL}/` },
  ];
  linksMap.set(`${SITE_URL}/`, homeLinks);
  linksMap.set(`${SITE_URL}/zh/`, homeLinks);
  linksMap.set(`${SITE_URL}/en/`, homeLinks);

  // Bilingual post pairs (matches [...slug].astro hreflang logic exactly)
  for (const entries of translationGroups.values()) {
    if (entries.length < 2) continue;
    const links = entries
      .map((e) => ({
        lang: e.lang === 'en' ? 'en' : 'zh-Hans',
        url: e.url,
      }))
      .sort((a, b) => a.lang.localeCompare(b.lang));
    const defaultLink = links.find((l) => l.lang === 'en') || links[0];
    const fullLinks = [...links, { lang: 'x-default', url: defaultLink.url }];
    for (const e of entries) {
      linksMap.set(e.url, fullLinks);
    }
  }

  const indexedCategories = new Set();
  for (const [catUrl, set] of categoryPostSets.entries()) {
    if (set.size >= 3) {
      indexedCategories.add(catUrl);
    }
  }

  return { lastmodMap, linksMap, indexedCategories };
}

let cachedMeta = null;
function getMeta() {
  if (!cachedMeta) {
    cachedMeta = buildSitemapMeta();
  }
  return cachedMeta;
}

const EXCLUDED_PATHS = new Set(['/search/', '/404/', '/404.html']);

export function shouldIncludeInSitemap(page) {
  try {
    const parsed = new URL(page);
    const pathname = parsed.pathname;
    if (EXCLUDED_PATHS.has(pathname)) return false;
    // Exclude thin tag archives (noindex, follow) to focus crawl budget on articles
    if (pathname.startsWith('/tag/')) return false;
    // Exclude thin category archives (< 3 posts, noindex, follow)
    if (pathname.startsWith('/category/')) {
      const { indexedCategories } = getMeta();
      return indexedCategories.has(parsed.href);
    }
    return true;
  } catch {
    return true;
  }
}

export function serializeSitemapItem(item) {
  const { lastmodMap, linksMap } = getMeta();
  const lastmod = lastmodMap.get(item.url);
  const links = linksMap.get(item.url);
  const next = { ...item };
  if (lastmod) next.lastmod = lastmod;
  if (links) next.links = links;
  return next;
}
