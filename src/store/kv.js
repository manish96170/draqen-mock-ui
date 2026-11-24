import { openDB } from 'idb';

/**
 * Mock persistence without localStorage (F26 RULE-1, browser-database.md): a synchronous in-memory map hydrated once from
 * IndexedDB (`kvReady`: main.jsx defines the app element only after it resolves; the Redux store is created lazily for the same reason), with write-through to IndexedDB. API mirrors the Storage subset the mock needs.
 * `window.__dqKv` (+ `window.__DQ_SEED`, applied once at hydration) are mock-only hooks for the smoke tests.
 */
const mem = new Map();
let db = null;
let pending = Promise.resolve();
const queue = (fn) => { pending = pending.then(fn, fn).catch(() => {}); return pending; };

export const kv = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => { mem.set(k, String(v)); queue(() => db?.put('kv', String(v), k)); },
  removeItem: (k) => { mem.delete(k); queue(() => db?.delete('kv', k)); },
  get length() { return mem.size; },
  key: (i) => [...mem.keys()][i] ?? null,
  flush: () => pending,
};
export const kvReady = (async function hydrateKv() {
  try {
    db = await openDB('draqen-mock', 1, { upgrade: (d) => d.createObjectStore('kv') });
    const [keys, vals] = await Promise.all([db.getAllKeys('kv'), db.getAll('kv')]);
    keys.forEach((k, i) => mem.set(k, vals[i]));
  } catch { db = null; }
  const seed = globalThis.__DQ_SEED;
  if (seed) { Object.entries(seed).forEach(([k, v]) => kv.setItem(k, v)); delete globalThis.__DQ_SEED; }
  await pending;
})();

if (typeof window !== 'undefined') window.__dqKv = kv;

