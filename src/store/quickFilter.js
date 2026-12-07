import { kv } from './kv.js';

/** Quick value filters (F07c section 9): one search over the values of every field. Pure ranking and merging, no UI. */
export const PER_PROVIDER = 10;
export const TOTAL = 50;
const RECENT_KEY = 'draqen-mock-quick-recent';
const RECENT_MAX = 100;

export const fold = (s) => String(s ?? '').normalize('NFC').toLocaleLowerCase();

/** 0 exact, 1 a word starts with the query, 2 substring, -1 no match (casefolded). */
export function scoreOf(label, query) {
  const l = fold(label), q = fold(query).trim();
  if (!q) return -1;
  if (l === q) return 0;
  if (l.split(/[^\p{L}\p{N}]+/u).some((w) => w.startsWith(q)) || l.startsWith(q)) return 1;
  return l.includes(q) ? 2 : -1;
}

export const recentKey = (field, id) => `${field}:${id}`;
export const readRecent = () => { try { return JSON.parse(kv.getItem(RECENT_KEY) || '[]'); } catch { return []; } };
export const pushRecent = (field, id) => { try { kv.setItem(RECENT_KEY, JSON.stringify([recentKey(field, id), ...readRecent().filter((k) => k !== recentKey(field, id))].slice(0, RECENT_MAX))); } catch { /* ignore */ } };

/**
 * `providers` = [{field, label, multi, options:[{id,label}]}]. Ranking: exact, word-prefix, substring, then recency of use (`recent` = keys, newest first), then label.
 * At most 10 per provider and 50 in total. The result keeps the provider order of first appearance so headings stay contiguous.
 */
export function rankValues(providers, query, recent = []) {
  if (!fold(query).trim()) return [];
  const pos = new Map(recent.map((k, i) => [k, i]));
  const all = [];
  providers.forEach((p, pi) => {
    const own = [];
    for (const o of p.options) {
      const s = scoreOf(o.label, query);
      if (s >= 0) own.push({ field: p.field, id: o.id, label: o.label, group: p.label, multi: !!p.multi, score: s, rec: pos.get(recentKey(p.field, o.id)) ?? Infinity, pi });
    }
    own.sort(cmp);
    all.push(...own.slice(0, PER_PROVIDER));
  });
  const top = all.sort(cmp).slice(0, TOTAL);
  const order = [...new Set(top.map((r) => r.field))];
  return order.flatMap((f) => top.filter((r) => r.field === f)).map(({ score: _s, rec: _r, pi: _p, ...r }) => r);
}
function cmp(a, b) { return a.score - b.score || a.rec - b.rec || a.pi - b.pi || a.label.localeCompare(b.label) || String(a.id).localeCompare(String(b.id)); }

/** Adds a condition for a chosen value. A single condition per field and operator: a second value of the same field is merged into its `in` list. */
export function mergeValue(filter, { field, id }, newId = () => `${field}-${Date.now()}`) {
  const at = filter.findIndex((l) => l.field === field && l.op === 'in');
  if (at < 0) return [...filter, { id: newId(), field, op: 'in', value: [id] }];
  if (filter[at].value.includes(id)) return filter;
  return filter.map((l, i) => (i === at ? { ...l, value: [...l.value, id] } : l));
}
