import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../../lib/i18n';
import { getAllPosts } from '../../lib/posts';

export async function GET(context: APIContext) {
  const posts = (await getAllPosts()).filter((p) => p.data.lang === 'zh').slice(0, 50);
  return rss({
    title: SITE.title.zh,
    description: SITE.description.zh,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: post.data.permalink,
      categories: post.data.categories,
    })),
  });
}
