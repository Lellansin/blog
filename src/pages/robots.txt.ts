import type { APIRoute } from 'astro';
import { SITE } from '../lib/i18n';

export const GET: APIRoute = () => {
  const body = [
    '# #DeClaude — Block Anthropic / Claude crawlers & fetchers',
    'User-agent: ClaudeBot',
    'Disallow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Disallow: /',
    '',
    'User-agent: Claude-User',
    'Disallow: /',
    '',
    'User-agent: Claude-Web',
    'Disallow: /',
    '',
    'User-agent: anthropic-ai',
    'Disallow: /',
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /*?*like_comment=',
    'Disallow: /*?*_wpnonce=',
    '',
    `Sitemap: ${SITE.url}/sitemap-index.xml`,
    '',
  ].join('\n');
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
