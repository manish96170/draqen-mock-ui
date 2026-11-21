import fs from 'node:fs';
import path from 'node:path';

export const MOCK = path.resolve('.');
export const ROOT = path.resolve('..');
export const DOCS = path.resolve('../docs');

/** rel -> absolute path ('repo/' = draqen root, 'mock/' = this app, otherwise under docs/). */
export const absOf = (rel) => (rel.startsWith('repo/') ? path.join(ROOT, rel.slice(5)) : rel.startsWith('mock/') ? path.join(MOCK, rel.slice(5)) : path.join(DOCS, rel));
export const docId = (rel) => rel.replace(/\.md$/, '').replaceAll('/', '--');
export const docUrl = (rel) => `/#/diagram/${docId(rel)}`;
export const read = (rel) => fs.readFileSync(absOf(rel), 'utf8');
export const exists = (rel) => fs.existsSync(absOf(rel));

const num = (a, b) => a.localeCompare(b, 'en', { numeric: true });
export const listDir = (d) => fs.readdirSync(path.join(DOCS, d), { withFileTypes: true }).filter((e) => e.isFile() && e.name.endsWith('.md')).map((e) => `${d}/${e.name}`).sort(num);

export function titleOf(text, rel) {
  const h = text.match(/^#\s+(.+)$/m)?.[1]?.replace(/[`*]/g, '').trim() || rel.split('/').pop().replace(/\.md$/, '');
  return h.length > 72 ? `${h.slice(0, 70).replace(/[:,(\s]+\S*$/, '')}…` : h;
}

/** reviewed | pending | unverified | draft, from the first "Status:" line of a doc. */
export function statusOf(text) {
  const line = text.split('\n').slice(0, 15).find((l) => /^\**status\**:/i.test(l.trim()) || /^>\s*status/i.test(l)) || '';
  const note = line.replace(/^>?\s*\**status\**:\s*/i, '').replace(/[*`]/g, '').slice(0, 140);
  let status = 'draft';
  if (/^\s*\**\s*reviewed/i.test(note)) status = 'reviewed';
  else if (/proposed|pending|owner review|not run/i.test(note)) status = 'pending';
  else if (/unverified|from memory/i.test(note)) status = 'unverified';
  return { status, note };
}

export const kb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
