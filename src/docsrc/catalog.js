import { relPaths } from './sources.js';

const SECTIONS = ['Architecture', 'Flows', 'Jobs', 'Plan and guides', 'Mock UI', 'Features', 'UI specs', 'ADRs', 'Data model', 'Database', 'Catalogs', 'Spikes', 'Guides'];
export const TABS = { diagrams: ['Architecture', 'Flows', 'Jobs'], specs: ['Plan and guides', 'Guides', 'Mock UI', 'Features', 'UI specs', 'ADRs', 'Data model', 'Database', 'Catalogs', 'Spikes'] };

export const docId = (rel) => rel.replace(/\.md$/, '').replaceAll('/', '--');
const humanize = (s) => s.replace(/^([A-Za-z]*\d+)[-_]/, '$1 ').replace(/[-_]+/g, ' ').replace(/^(\S+ )?(\w)/, (m, a = '', b) => a + b.toUpperCase());

function sectionOf(rel) {
  if (rel.startsWith('diagrams/flows/')) return 'Flows';
  if (rel.startsWith('diagrams/jobs/')) return 'Jobs';
  if (rel.startsWith('diagrams/')) return /\/A\d+/.test(rel) ? 'Architecture' : 'Guides';
  const top = rel.split('/')[0];
  if (top === 'repo') return 'Plan and guides';
  return { features: 'Features', ui: 'UI specs', adr: 'ADRs', spikes: 'Spikes', mock: 'Mock UI', 'data-model': 'Data model', db: 'Database', catalogs: 'Catalogs' }[top] || 'Guides';
}

/** @typedef {{id:string, rel:string, section:string, title:string, tab:'diagrams'|'specs'}} DocEntry */
/** @returns {DocEntry[]} */
export function buildCatalog(rels = relPaths()) {
  return rels.map((rel) => {
    const section = sectionOf(rel);
    const name = rel.split('/').pop().replace(/\.md$/, '');
    const readme = /^README$/i.test(name);
    const dirName = rel.split('/').slice(-2, -1)[0];
    const title = readme ? `${{ repo: 'Draqen', mock: 'Mock UI' }[dirName] || dirName || 'Docs'} README` : humanize(name);
    const tab = TABS.diagrams.includes(section) ? 'diagrams' : 'specs';
    return { id: docId(rel), rel, section, title, tab };
  }).sort((a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section) || a.rel.localeCompare(b.rel, 'en', { numeric: true }));
}

export const CATALOG = buildCatalog();
export const findDoc = (id) => CATALOG.find((d) => d.id === id);

/** Virtual repo paths: `docs/<rel>`, `draqen-mock-ui/<file>` and bare `<file>` (draqen root) for the repo/ and mock/ pseudo folders. */
const toAbs = (rel) => (rel.startsWith('repo/') ? rel.slice(5) : rel.startsWith('mock/') ? `draqen-mock-ui/${rel.slice(5)}` : `docs/${rel}`);
const fromAbs = (abs) => (abs.startsWith('docs/') ? abs.slice(5) : abs.startsWith('draqen-mock-ui/') ? `mock/${abs.slice(15)}` : `repo/${abs}`);

/** Resolve a markdown link (relative to doc `fromRel`) to a catalog entry, or null. */
export function resolveDocLink(fromRel, href) {
  const clean = href.split('#')[0];
  if (!/\.md$/.test(clean) || /^[a-z]+:/i.test(clean)) return null;
  const parts = toAbs(fromRel).split('/').slice(0, -1);
  for (const seg of clean.split('/')) { if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg); }
  const abs = parts.join('/');
  return CATALOG.find((d) => d.rel === fromAbs(abs)) || null;
}

export function groupDocs(entries) {
  const by = new Map();
  for (const e of entries) { if (!by.has(e.section)) by.set(e.section, []); by.get(e.section).push(e); }
  return [...by].map(([label, items]) => ({ id: label, label, items }));
}
