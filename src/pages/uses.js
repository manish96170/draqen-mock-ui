import { PAGES } from './index.js';

/** Kit/template components each built page imports, read from the page sources. Lives apart from index.js so the source globs stay out of the first-load bundle (Design map only). */
const sources = import.meta.glob('./*/*.jsx', { query: '?raw', import: 'default' });

const KIT_IMPORT = /import\s*\{([^}]+)\}\s*from\s*'[^']*(?:ui-kit|templates)[^']*'/g;
/** Kit/template components each built page imports: `{ [pageId]: string[] }`. */
export async function loadUses() {
  const out = {};
  await Promise.all(Object.entries(sources).map(async ([file, load]) => {
    const id = file.split('/')[1];
    if (!PAGES.some((p) => p.id === id && p.Component)) return;
    const names = (out[id] ||= new Set());
    for (const m of (await load()).matchAll(KIT_IMPORT)) m[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean).forEach((n) => names.add(n));
  }));
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v].sort()]));
}

