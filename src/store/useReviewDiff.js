import { useCallback, useEffect, useMemo, useState } from 'react';
import REVIEWS_SEED from '../data/seeds/reviews.js';
import { usePersistentState } from './usePersistentState.js';

/** Lazily generated diff of a PR: { files, commits, threads, guide, loading }. */
export function useReviewDiff(prId) {
  const [data, setData] = useState({ id: null });
  useEffect(() => { let on = true; REVIEWS_SEED.diffFor(prId).then((d) => on && setData({ ...d, id: prId })); return () => { on = false; }; }, [prId]);
  return data.id === prId ? { ...data, loading: false } : { files: [], commits: [], threads: [], guide: [], loading: true };
}

/** Threads of a PR: seed threads plus the user's replies, reactions, resolves and new threads (persisted). */
export function useReviewThreads(prId, seed, me) {
  const [all, setAll] = usePersistentState('reviews.threads', {});
  const threads = all[prId] || seed;
  const write = useCallback((fn) => setAll((a) => ({ ...a, [prId]: fn(a[prId] || seed) })), [setAll, prId, seed]);
  const uid = () => `c-${Math.random().toString(36).slice(2, 8)}`;
  const mk = (body) => ({ id: uid(), authorId: me, body, at: new Date().toISOString(), reactions: {} });
  return useMemo(() => ({
    threads,
    add: (path, line, body) => write((t) => [...t, { id: uid(), path, line, resolved: false, comments: [mk(body)] }]),
    reply: (tid, body) => write((t) => t.map((x) => (x.id === tid ? { ...x, comments: [...x.comments, mk(body)] } : x))),
    resolve: (tid, v) => write((t) => t.map((x) => (x.id === tid ? { ...x, resolved: v } : x))),
    react: (tid, cid, emoji) => write((t) => t.map((x) => (x.id !== tid ? x : { ...x, comments: x.comments.map((c) => {
      if (c.id !== cid) return c;
      const who = c.reactions?.[emoji] || [];
      return { ...c, reactions: { ...c.reactions, [emoji]: who.includes(me) ? who.filter((w) => w !== me) : [...who, me] } };
    }) }))),
  }), [threads, write, me]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Reviewed-file marks (persisted per PR): [Set, toggle(path, v)]. */
export function useViewedFiles(prId) {
  const [all, setAll] = usePersistentState('reviews.viewed', {});
  const set = useMemo(() => new Set(all[prId] || []), [all, prId]);
  const toggle = useCallback((path, v) => setAll((a) => { const s = new Set(a[prId] || []); if (v) s.add(path); else s.delete(path); return { ...a, [prId]: [...s] }; }), [setAll, prId]);
  return [set, toggle];
}
