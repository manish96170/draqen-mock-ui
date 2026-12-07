import { createSlice } from '@reduxjs/toolkit';
import { loadPersisted, savePersisted } from './usePersistentState.js';

/** Per-user state that is not an issue field: favorites with folders, subscriptions, reminders, drafts, pinned view tabs, list display state. Seeded fake data. */
export const FAVORITE_LIMIT = 200;
export const FOLDER_LIMIT = 50;
export const SEED = {
  favorites: [
    { id: 'fav-1', type: 'issue', targetId: 'iss-1', folderId: null }, { id: 'fav-2', type: 'project', targetId: 'p-1', folderId: null },
    { id: 'fav-3', type: 'issue', targetId: 'iss-2', folderId: 'fold-1' }, { id: 'fav-4', type: 'view', targetId: 'v-urgent', label: 'Urgent and high', folderId: 'fold-1' },
  ],
  folders: [{ id: 'fold-1', name: 'Release prep' }],
  folderOpen: { 'fold-1': true },
  subscriptions: { 'iss-1': true, 'iss-3': true },
  reminders: {},
  subscribers: {},
  drafts: [
    { id: 'dr-1', title: 'Retry policy for webhook delivery', teamKey: 'ENG', updatedAt: '2026-12-01T16:20:00.000Z' },
    { id: 'dr-2', title: '', teamKey: 'DSN', updatedAt: '2026-11-30T09:05:00.000Z' },
    { id: 'dr-3', title: 'Empty state copy for the portal', teamKey: 'SUP', updatedAt: '2026-11-28T13:40:00.000Z' },
  ],
  templates: [],
  pins: ['v-urgent'],
  inboxBadge: 'count',
  hiddenGroups: {},
  hiddenColumns: {},
  wip: {},
  display: { completedWindow: 'all', showTriage: false, nested: 'all', groupOrderDir: 'asc', groupTotal: 'count', props: ['project', 'cycle', 'labels', 'due', 'assignee', 'updated'], showEmptyGroups: false },
  teamDefaults: {},
  displayOver: {},
  facets: { open: false },
  insights: { open: false, chart: 'bar', step: 'week', measure: 'count', slice: 'status', segment: 'none', savedFor: {} },
};
const uid = (p, list) => `${p}-${list.reduce((n, x) => Math.max(n, Number(String(x.id).split('-').pop()) || 0), 0) + 1}`;
const folderOf = (s, id) => s.favorites.filter((f) => f.folderId === id);

export const personalSlice = createSlice({
  name: 'personal', initialState: () => ({ ...SEED, ...loadPersisted('personal', SEED) }),
  reducers: {
    reset: () => SEED,
    toggleFavorite: (s, { payload: { type, targetId, label } }) => {
      const at = s.favorites.findIndex((f) => f.type === type && f.targetId === targetId);
      if (at >= 0) s.favorites.splice(at, 1); else if (s.favorites.length < FAVORITE_LIMIT) s.favorites.push({ id: uid('fav', s.favorites), type, targetId, ...(label ? { label } : {}), folderId: null });
    },
    removeFavorite: (s, { payload }) => { s.favorites = s.favorites.filter((f) => f.id !== payload); },
    addFolder: (s, { payload }) => {
      const name = String(payload || '').trim().slice(0, 60);
      if (name && s.folders.length < FOLDER_LIMIT && !s.folders.some((f) => f.name.toLowerCase() === name.toLowerCase())) { const id = uid('fold', s.folders); s.folders.push({ id, name }); s.folderOpen[id] = true; }
    },
    renameFolder: (s, { payload: { id, name } }) => { const f = s.folders.find((x) => x.id === id); if (f && name.trim()) f.name = name.trim().slice(0, 60); },
    removeFolder: (s, { payload }) => { folderOf(s, payload).forEach((f) => { f.folderId = null; }); s.folders = s.folders.filter((f) => f.id !== payload); },
    moveFavorite: (s, { payload: { id, folderId } }) => { const f = s.favorites.find((x) => x.id === id); if (f && (!folderId || s.folders.some((x) => x.id === folderId))) f.folderId = folderId || null; },
    toggleFolderOpen: (s, { payload }) => { s.folderOpen[payload] = !s.folderOpen[payload]; },
    setSubscribed: (s, { payload: { ids, on } }) => { ids.forEach((id) => { if (on) s.subscriptions[id] = true; else delete s.subscriptions[id]; }); },
    setSubscribers: (s, { payload: { id, members } }) => { s.subscribers[id] = members; },
    setReminder: (s, { payload: { ids, at } }) => { ids.forEach((id) => { if (at) s.reminders[id] = { at }; else delete s.reminders[id]; }); },
    addDraft: (s, { payload }) => { s.drafts.unshift({ id: uid('dr', s.drafts), ...payload }); },
    removeDraft: (s, { payload }) => { s.drafts = s.drafts.filter((d) => d.id !== payload); },
    addTemplate: (s, { payload }) => { s.templates.push({ id: uid('tpl', s.templates), ...payload }); },
    setPin: (s, { payload: { id, on } }) => { s.pins = on ? [...new Set([...s.pins, id])] : s.pins.filter((x) => x !== id); },
    setBadge: (s, { payload }) => { s.inboxBadge = payload; },
    hideGroup: (s, { payload: { key, on } }) => { if (on) s.hiddenGroups[key] = true; else delete s.hiddenGroups[key]; },
    clearHiddenGroups: (s) => { s.hiddenGroups = {}; },
    hideColumn: (s, { payload: { team, id, on } }) => { const t = s.hiddenColumns[team] || (s.hiddenColumns[team] = {}); if (on) t[id] = true; else delete t[id]; },
    setWip: (s, { payload: { id, n } }) => { if (n > 0) s.wip[id] = n; else delete s.wip[id]; },
    setDisplay: (s, { payload }) => { s.display = { ...s.display, ...payload }; },
    markOver: (s, { payload: { scope, keys } }) => { s.displayOver[scope] = [...new Set([...(s.displayOver[scope] || []), ...keys])]; },
    clearOver: (s, { payload }) => { delete s.displayOver[payload]; },
    setTeamDefault: (s, { payload: { scope, entry } }) => { s.teamDefaults[scope] = entry; },
    setInsights: (s, { payload }) => { s.insights = { ...s.insights, ...payload }; if (payload.open) s.facets = { ...s.facets, open: false }; }, // one slot: insights and the side panel are exclusive
    setFacets: (s, { payload }) => { s.facets = { ...s.facets, ...payload }; if (payload.open) s.insights = { ...s.insights, open: false }; },
  },
});
export const personalActions = personalSlice.actions;
export const persistPersonal = (state) => savePersisted('personal', state.personal);
export const selectPersonal = (s) => s.personal;
