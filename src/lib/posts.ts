import { getCollection, type CollectionEntry } from 'astro:content';
import commentsData from '../data/comments.json';

export interface ArchivedComment {
  id: number;
  parent: number;
  author: string;
  date: string;
  content: string;
}

const commentsMap = commentsData as Record<string, ArchivedComment[]>;

export async function getAllPosts(): Promise<CollectionEntry<'posts'>[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getAllPages(): Promise<CollectionEntry<'pages'>[]> {
  const pages = await getCollection('pages');
  return pages.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function getCommentsForPath(permalink: string): ArchivedComment[] {
  return commentsMap[permalink] ?? [];
}

/**
 * Extract the first local image path (`/images/...`) from a post's raw body
 * for use as a reliable, fast-loading list thumbnail.
 */
export function extractPostThumbnail(body: string | undefined): string | null {
  if (!body) return null;
  const noCode = body.replace(/```[\s\S]*?```/g, '');
  const mdMatch = noCode.match(/!\[[^\]]*\]\((\/images\/[^)\s]+)\)/);
  const htmlMatch = noCode.match(/<img\b[^>]*\bsrc=["'](\/images\/[^"'\s]+)["']/i);
  if (mdMatch && htmlMatch) {
    return (mdMatch.index ?? 0) <= (htmlMatch.index ?? 0) ? mdMatch[1] : htmlMatch[1];
  }
  return mdMatch?.[1] ?? htmlMatch?.[1] ?? null;
}

export function getCategoryCounts(posts: CollectionEntry<'posts'>[]): Array<{ name: string; count: number }> {
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const cat of post.data.categories) {
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getTagCounts(posts: CollectionEntry<'posts'>[]): Array<{ name: string; count: number }> {
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
