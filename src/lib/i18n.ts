export type Lang = 'zh' | 'en';

export const SITE = {
  url: 'https://lellansin.dev',
  author: 'Lellansin',
  github: 'https://github.com/Lellansin',
  x: 'https://x.com/Lellansin',
  repo: 'https://github.com/Lellansin/blog',
  title: {
    zh: "Lellansin's 冰森",
    en: "Lellansin's Blog",
  },
  tagline: {
    zh: 'Stay hungry, stay foolish, stay patient.',
    en: 'Stay hungry, stay foolish, stay patient.',
  },
  description: {
    zh: 'Lellansin（冰森）的技术博客：记录 AI Agent、Node.js、C/C++、Windows / Linux 系统编程与工程实践。',
    en: 'Technical blog by Lellansin covering AI Agents, software architecture, Node.js, C/C++, and systems engineering.',
  },
};

export const UI = {
  zh: {
    navHome: '首页',
    navArchives: '归档',
    navTutorials: '教程',
    navCategories: '分类',
    navGuestbook: '留言板',
    navSearch: '搜索',
    tabZh: '中文',
    tabEn: 'English',
    tabAll: '全部',
    featuredSeries: '经典系列教程',
    latestPosts: '文章列表',
    showMore: '加载更多文章',
    viewAllArchives: '查看全部归档',
    readingTime: (m: number) => `约 ${m} 分钟阅读`,
    commentsTitle: (n: number) => `历史评论 (${n})`,
    commentsArchivedNote: '以上为原 WordPress 博客迁移归档的历史评论。',
    prevPost: '上一篇',
    nextPost: '下一篇',
    switchTranslation: '阅读英文版',
    otherLangHint: (count: number) => `还有 ${count} 篇英文文章`,
    otherLangAction: '切换查看',
    emptyPosts: '当前语言下暂无文章。',
    searchPlaceholder: '搜索 270+ 篇中英文技术文章...',
    notFoundTitle: '页面未找到 (404)',
    notFoundDesc: '你访问的页面可能已移动或不存在，可以试试站内搜索或浏览归档。',
    backHome: '返回首页',
    allCategories: '全部分类',
    allTags: '全部标签',
    postsCount: (n: number) => `${n} 篇`,
  },
  en: {
    navHome: 'Home',
    navArchives: 'Archives',
    navTutorials: 'Tutorials',
    navCategories: 'Categories',
    navGuestbook: 'Guestbook',
    navSearch: 'Search',
    tabZh: '中文',
    tabEn: 'English',
    tabAll: 'All',
    featuredSeries: 'Classic Tutorial Series (中文)',
    latestPosts: 'Articles',
    showMore: 'Load more posts',
    viewAllArchives: 'Browse full archive',
    readingTime: (m: number) => `${m} min read`,
    commentsTitle: (n: number) => `Archived Comments (${n})`,
    commentsArchivedNote: 'Historical comments preserved from the original WordPress blog.',
    prevPost: 'Previous',
    nextPost: 'Next',
    switchTranslation: 'Read in 中文',
    otherLangHint: (count: number) => `Also ${count} technical articles in Chinese (中文)`,
    otherLangAction: 'Switch to view',
    emptyPosts: 'No articles in this language yet.',
    searchPlaceholder: 'Search 270+ Chinese & English articles...',
    notFoundTitle: 'Page Not Found (404)',
    notFoundDesc: 'The page you are looking for may have moved. Try searching or browsing the archive.',
    backHome: 'Back to Home',
    allCategories: 'Categories',
    allTags: 'Tags',
    postsCount: (n: number) => `${n} posts`,
  },
} as const;

export const FEATURED_SERIES = [
  {
    title: 'Windows 编程之路',
    desc: 'Windows API / GDI / 进程线程 / 系统底层实战系列',
    href: '/tutorials/windows-编程之路/',
  },
  {
    title: 'C 语言基础与标准库',
    desc: '从入门到指针、内存模型与 C 标准库源码剖析',
    href: '/tutorials/c-chinese-tutorial/',
  },
  {
    title: 'Node.js 工程实践',
    desc: '异步编程、模块机制、MongoDB 与后端服务踩坑记录',
    href: '/node-js-tutorial/',
  },
  {
    title: '木马，你好！',
    desc: '经典 Windows 网络编程与安全原理教学系列',
    href: '/tutorials/hello_trojan/',
  },
  {
    title: 'Unix Makefile 教程',
    desc: '共 10 篇：规则、宏、依赖、指令与工程构建实践',
    href: '/2018/11/06/makefile-intro/',
  },
  {
    title: 'CMake 基础教程',
    desc: '共 7 篇：CMake 官方教程中文版，覆盖构建、测试与打包',
    href: '/2018/11/06/cmake-quick-start/',
  },
  {
    title: 'Kotlin 入门教程',
    desc: '共 8 篇：环境搭建、基本类型、控制流与面向对象基础',
    href: '/2019/01/08/kotlin-overview/',
  },
];

export function formatDate(date: Date, lang: Lang = 'zh'): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  if (lang === 'en') {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return `${y}-${m}-${d}`;
}

export function estimateReadingTime(body: string, lang: Lang = 'zh'): number {
  const plain = body.replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]+>/g, ' ').trim();
  if (lang === 'en') {
    const words = plain.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
  }
  const cjk = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = plain.replace(/[\u4e00-\u9fff]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round((cjk / 350) + (words / 220)));
}

export function stripSlashes(permalink: string): string {
  return permalink.replace(/^\/+|\/+$/g, '');
}

export function slugifyTaxonomy(name: string): string {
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
