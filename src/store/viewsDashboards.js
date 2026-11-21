import { useSyncExternalStore } from 'react';
import { SEEDS } from '../data/seeds/index.js';
import { loadPersisted, savePersisted, onPersistentReset } from './usePersistentState.js';

const seed = () => ({ views: structuredClone(SEEDS.viewsDashboards.VIEWS), dashboards: structuredClone(SEEDS.viewsDashboards.DASHBOARDS) });
let state = loadPersisted('views-dashboards', seed);
const subs = new Set();
const commit = (next) => { state = next; savePersisted('views-dashboards', state); subs.forEach((f) => f()); };
onPersistentReset(() => { state = seed(); subs.forEach((f) => f()); });

/** Saved views + dashboards (mock persistence in localStorage; seed in src/data/seeds/views-dashboards.js). */
export function useVD() {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
  const upsert = (coll) => (row) => commit({ ...state, [coll]: state[coll].some((x) => x.id === row.id) ? state[coll].map((x) => (x.id === row.id ? { ...x, ...row } : x)) : [...state[coll], row] });
  const remove = (coll) => (id) => commit({ ...state, [coll]: state[coll].filter((x) => x.id !== id) });
  return {
    views: s.views, dashboards: s.dashboards, reset: () => commit(seed()),
    saveView: upsert('views'), removeView: remove('views'), saveDashboard: upsert('dashboards'), removeDashboard: remove('dashboards'),
    cloneDashboard(d, ownerId) {
      const id = `d-${Date.now()}`;
      upsert('dashboards')({ ...structuredClone(d), id, name: `${d.name} (copy)`, builtIn: false, home: false, favorite: false, role: null, ownerId, grants: [], link: null, schedules: [] });
      return id;
    },
    /** Save a view edit and append a version (who/when/summary). */
    commitView(view, patch, by, summary) {
      const n = (view.versions[0]?.n || 0) + 1;
      upsert('views')({ ...view, ...patch, versions: [{ id: `${view.id}-v${n}`, n, by, at: new Date().toISOString(), summary, snapshot: { filter: view.filter, query: view.query, display: view.display } }, ...view.versions] });
    },
  };
}
