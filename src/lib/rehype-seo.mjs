import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
const dimCache = new Map();

function readImageDimensions(src) {
  if (!src || !src.startsWith('/images/')) return null;
  if (dimCache.has(src)) return dimCache.get(src);

  let result = null;
  try {
    const cleanPath = decodeURIComponent(src.split(/[?#]/)[0]);
    const filePath = path.join(PUBLIC_DIR, cleanPath.replace(/^\/+/, ''));
    if (fs.existsSync(filePath)) {
      const buf = fs.readFileSync(filePath);
      result = parseImageSize(buf);
    }
  } catch {
    result = null;
  }
  dimCache.set(src, result);
  return result;
}

function parseImageSize(buf) {
  if (!buf || buf.length < 16) return null;

  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf.length >= 24) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }

  // WebP
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP' && buf.length >= 30) {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X' && buf.length >= 30) {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width: w, height: h };
    }
    if (chunk === 'VP8 ' && buf.length >= 30) {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === 'VP8L' && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
  }

  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
        continue;
      }
      const len = buf.readUInt16BE(i + 2);
      if (len < 2) break;
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        if (i + 9 <= buf.length) {
          return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
        }
      }
      i += 2 + len;
    }
  }

  return null;
}

function walk(node, fn) {
  if (!node || typeof node !== 'object') return;
  fn(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walk(child, fn);
    }
  }
}

const HEADING_SHIFT = { h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h6' };

function enhanceRawImgTags(html) {
  return html.replace(/<img\b([^>]*?)(\/?)>/gi, (full, attrs, selfClose) => {
    let out = attrs;
    if (!/\bloading\s*=/i.test(out)) out += ' loading="lazy"';
    if (!/\bdecoding\s*=/i.test(out)) out += ' decoding="async"';
    if (!/\balt\s*=/i.test(out)) out += ' alt=""';
    if (!(/\bwidth\s*=/i.test(out) && /\bheight\s*=/i.test(out))) {
      const srcMatch = out.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
      if (srcMatch) {
        const dims = readImageDimensions(srcMatch[1]);
        if (dims && dims.width > 0 && dims.height > 0) {
          if (!/\bwidth\s*=/i.test(out)) out += ` width="${dims.width}"`;
          if (!/\bheight\s*=/i.test(out)) out += ` height="${dims.height}"`;
        }
      }
    }
    return `<img${out}${selfClose}>`;
  });
}

function demoteRawHeadings(html) {
  return html.replace(/<(\/?)h([1-5])\b/gi, (_, slash, level) => {
    const next = Math.min(6, Number(level) + 1);
    return `<${slash}h${next}`;
  });
}

export function rehypeSeoEnhance() {
  return (tree) => {
    let hasBodyH1 = false;
    walk(tree, (node) => {
      if (node.type === 'element' && node.tagName === 'h1') {
        hasBodyH1 = true;
      } else if (node.type === 'raw' && typeof node.value === 'string' && /<h1\b/i.test(node.value)) {
        hasBodyH1 = true;
      }
    });

    walk(tree, (node) => {
      if (node.type === 'raw' && typeof node.value === 'string') {
        let val = node.value;
        if (hasBodyH1 && /<\/?h[1-5]\b/i.test(val)) {
          val = demoteRawHeadings(val);
        }
        if (/<img\b/i.test(val)) {
          val = enhanceRawImgTags(val);
        }
        node.value = val;
        return;
      }

      if (node.type !== 'element') return;

      // 1. Demote body <h1> so every page has strictly one <h1> (the article title)
      if (hasBodyH1 && HEADING_SHIFT[node.tagName]) {
        node.tagName = HEADING_SHIFT[node.tagName];
      }

      // 2. Enhance <img> with lazy loading, async decoding, alt attribute, and local dimensions
      if (node.tagName === 'img') {
        const props = (node.properties = node.properties || {});
        if (props.loading === undefined) props.loading = 'lazy';
        if (props.decoding === undefined) props.decoding = 'async';
        if (props.alt === undefined) props.alt = '';
        if (typeof props.src === 'string' && (!props.width || !props.height)) {
          const dims = readImageDimensions(props.src);
          if (dims && dims.width > 0 && dims.height > 0) {
            props.width = dims.width;
            props.height = dims.height;
          }
        }
      }
    });
  };
}
