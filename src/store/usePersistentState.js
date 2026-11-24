import { useCallback, useSyncExternalStore } from 'react';
import { kv } from './kv.js';

/**
 * One persistence helper for every page/store that keeps mock data outside Redux.
 * IndexedDB-backed key-value store (store/kv.js) under `draqen-mock-state:v<VERSION>:<key>`; bump VERSION to invalidate old shapes.
 * "Reset data" (Review toolbar) calls resetPersistentState(): all keys are removed, hooks fall back to their seed
 * and module stores registered with onPersistentReset() reseed themselves.
 */
export const STATE_VERSION = 1;
const PREFIX = 'draqen-mock-state:v';
const full = (key) => `${PREFIX}${STATE_VERSION}:${key}`;
const cache = new Map();
const subs = new Set();
const resetters = new Set();
const emit = () => subs.forEach((f) => f());
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

export function loadPersisted(key, initial) {
  if (!cache.has(key)) {
    let v;
    try { const raw = kv.getItem(full(key)); if (raw != null) v = JSON.parse(raw); } catch { /* corrupt or unavailable: use the seed */ }
    cache.set(key, v === undefined ? (typeof initial === 'function' ? initial() : initial) : v);
  }
  return cache.get(key);
}

export function savePersisted(key, value) {
  cache.set(key, value);
  try { kv.setItem(full(key), JSON.stringify(value)); } catch { /* quota or private mode: keep in memory only */ }
  emit();
}

/** Remove every persisted value (all versions) and tell module stores to reseed. */
export function resetPersistentState() {
  try {
    const keys = Array.from({ length: kv.length }, (_, i) => kv.key(i));
    keys.filter((k) => k?.startsWith(PREFIX)).forEach((k) => kv.removeItem(k));
  } catch { /* ignore */ }
  cache.clear();
  resetters.forEach((f) => f());
  emit();
}

/** Register a callback run by resetPersistentState (module-level stores). Returns an unsubscribe. */
export const onPersistentReset = (fn) => { resetters.add(fn); return () => resetters.delete(fn); };

/** Drop-in for useState(seed) whose value survives reload and is shared between components using the same key. */
export function usePersistentState(key, initial) {
  const value = useSyncExternalStore(subscribe, () => loadPersisted(key, initial));
  const set = useCallback((next) => savePersisted(key, typeof next === 'function' ? next(loadPersisted(key, initial)) : next), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, set];
}

/** Highest numeric id suffix in a persisted value (`"id":"ka-104"` -> 104): module stores start their id counters above it after a reload. */
export const maxIdSuffix = (value, floor = 0) => [...JSON.stringify(value).matchAll(/"id":"[a-z]+-(\d+)"/g)].reduce((m, x) => Math.max(m, Number(x[1])), floor);
