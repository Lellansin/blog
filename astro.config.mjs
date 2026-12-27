import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { shouldIncludeInSitemap, serializeSitemapItem } from './src/lib/sitemap-meta.mjs';
import { rehypeSeoEnhance } from './src/lib/rehype-seo.mjs';

export default defineConfig({
  site: 'https://lellansin.dev',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      namespaces: {
        news: false,
        xhtml: true,
        image: false,
        video: false,
      },
      filter: shouldIncludeInSitemap,
      serialize: serializeSitemapItem,
    }),
  ],
  markdown: {
    remarkPlugins: [[remarkMath, { singleDollarTextMath: false }]],
    rehypePlugins: [rehypeKatex, rehypeSeoEnhance],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: false,
    },
  },
});
