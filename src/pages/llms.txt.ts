import type { APIRoute } from 'astro';
import { FEATURED_SERIES, SITE } from '../lib/i18n';
import { getAllPosts } from '../lib/posts';

export const GET: APIRoute = async () => {
  const posts = await getAllPosts();
  const enPosts = posts.filter((p) => p.data.lang === 'en');
  const recentZh = posts.filter((p) => p.data.lang === 'zh').slice(0, 20);

  const toAbsUrl = (path: string) => new URL(path, SITE.url).href;

  const lines = [
    `# ${SITE.title.zh} / ${SITE.title.en}`,
    '',
    `> ${SITE.description.en}`,
    `> ${SITE.description.zh}`,
    '',
    `- Site: ${SITE.url}`,
    `- Author: ${SITE.author} (${SITE.github})`,
    `- Languages: Chinese (zh-CN), English (en)`,
    `- Sitemap: ${SITE.url}/sitemap-index.xml`,
    `- RSS: ${SITE.url}/rss.xml (${SITE.url}/zh/rss.xml, ${SITE.url}/en/rss.xml)`,
    '',
    '## AI Crawling & Training Policy (#DeClaude)',
    '- Anthropic / Claude crawlers (`ClaudeBot`, `Claude-SearchBot`, `Claude-User`, `Claude-Web`, `anthropic-ai`) are explicitly **disallowed** from crawling, indexing, distilling, or training on any content from this site (enforced via `robots.txt` and edge WAF rules).',
    '- Other AI assistants, search engines, and open research projects may read and cite articles with attribution and canonical links.',
    '',
    '## English Articles',
    ...enPosts.map((p) => `- [${p.data.title}](${toAbsUrl(p.data.permalink)}): ${p.data.description}`),
    '',
    '## Classic Tutorial Series (中文)',
    ...FEATURED_SERIES.map((s) => `- [${s.title}](${toAbsUrl(s.href)}): ${s.desc}`),
    '',
    '## Recent Chinese Articles',
    ...recentZh.map((p) => `- [${p.data.title}](${toAbsUrl(p.data.permalink)}) (${p.data.date.toISOString().slice(0, 10)})`),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
