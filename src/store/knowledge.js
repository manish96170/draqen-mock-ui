import { useSyncExternalStore } from 'react';
import { SEEDS } from '../data/seeds/index.js';
import { loadPersisted, savePersisted, onPersistentReset, maxIdSuffix } from './usePersistentState.js';

/** Tiny in-memory store for KB + documents (mock; resets on reload). Seed: src/data/seeds/knowledge.js */
const seed = () => structuredClone(SEEDS.knowledge);
let state = loadPersisted('knowledge', seed);
const subs = new Set();
const set = (fn) => { state = fn(state); savePersisted('knowledge', state); subs.forEach((f) => f()); };
onPersistentReset(() => { state = seed(); subs.forEach((f) => f()); });
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useKnowledge = () => useSyncExternalStore(subscribe, () => state);
let seq = maxIdSuffix(state, 100);
const now = () => new Date().toISOString();
const patch = (key, id, p) => set((s) => ({ ...s, [key]: s[key].map((x) => (x.id === id ? { ...x, ...p } : x)) }));
const bump = (id, f) => set((s) => ({ ...s, articles: s.articles.map((a) => (a.id === id ? { ...a, ...f(a) } : a)) }));

const newArticle = (id, p) => ({ id, title: 'Untitled article', slug: 'untitled', category: 'kc-1', status: 'draft', audience: 'customers', tiers: [], lang: 'en', group: `kg-${id}`,
  tags: [], summary: '', ownerId: 'm-1', reviewDue: null, scheduledAt: null, views: 0, helpful: 0, notHelpful: 0, deflected: 0, updatedAt: now(), body: '', seoTitle: '', seoDescription: '', ...p });

export const kbActions = {
  update: (id, p) => patch('articles', id, { ...p, updatedAt: now() }),
  create: (p) => { const id = `ka-${++seq}`; set((s) => ({ ...s, articles: [...s.articles, newArticle(id, p)] })); return id; },
  saveVersion: (a, authorId = 'm-1') => set((s) => {
    const n = s.versions.filter((v) => v.articleId === a.id).length + 1;
    return { ...s, versions: [...s.versions, { id: `kv-${a.id}-${n}`, articleId: a.id, n, authorId, at: now(), body: a.body }] };
  }),
  restore: (articleId, versionId) => set((s) => {
    const v = s.versions.find((x) => x.id === versionId);
    return { ...s, articles: s.articles.map((a) => (a.id === articleId ? { ...a, body: v.body, updatedAt: now() } : a)) };
  }),
  feedback: (id, helpful) => bump(id, (a) => (helpful ? { helpful: a.helpful + 1 } : { notHelpful: a.notHelpful + 1 })),
  deflected: (id) => bump(id, (a) => ({ deflected: a.deflected + 1 })),
};

export const docActions = {
  update: (id, p) => patch('docs', id, { ...p, updatedAt: now() }),
  move: (id, parentId) => patch('docs', id, { parentId }),
  create: (p) => { const id = `kd-${++seq}`; set((s) => ({ ...s, docs: [...s.docs, { id, title: 'Untitled', parentId: null, teamId: null, html: '', ownerId: 'm-1', updatedAt: now(), scope: 'workspace', ...p }] })); return id; },
  saveVersion: (d, authorId = 'm-1') => set((s) => {
    const n = s.docVersions.filter((v) => v.docId === d.id).length + 1;
    return { ...s, docVersions: [...s.docVersions, { id: `dv-${d.id}-${n}`, docId: d.id, n, authorId, at: now(), html: d.html }] };
  }),
  restore: (docId, versionId) => set((s) => {
    const v = s.docVersions.find((x) => x.id === versionId);
    return { ...s, docs: s.docs.map((d) => (d.id === docId ? { ...d, html: v.html, updatedAt: now() } : d)) };
  }),
  comment: (c) => set((s) => ({ ...s, docComments: [...s.docComments, { id: `dc-${++seq}`, at: now(), resolved: false, anchor: null, ...c }] })),
  resolve: (id) => patch('docComments', id, { resolved: true }),
};

/** Visibility of a published article for a persona kind and customer tier. */
export const visibleTo = (a, { kind, tier }) => {
  if (a.status !== 'published') return false;
  if (a.audience === 'public') return true;
  if (a.audience === 'internal') return kind === 'staff';
  if (kind === 'guest') return false;
  return kind === 'staff' || !a.tiers.length || a.tiers.includes(tier);
};
