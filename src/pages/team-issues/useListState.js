import { useMemo, useState } from 'react';
import { kv } from '../../store/kv.js';
import { NOW } from '../../data/prng.js';

const LS = 'draqen-mock-list-prefs';
const read = () => { try { return JSON.parse(kv.getItem(LS) || '{}'); } catch { return {}; } };
const BUILTIN = { active: [{ field: 'statusCategory', op: 'in', value: ['started', 'unstarted'] }], backlog: [{ field: 'statusCategory', op: 'in', value: ['backlog', 'triage'] }] };

/**
 * View state for the issue list (layout/group/sort/filter/search/collapse). Layout, group and sort persist per user.
 * `extra` = {display, hidden: ['status:st-1'], emptyKeys, currentCycleId, saved}: display options, hidden groups and the saved view of a pinned tab.
 */
export function useListState(teamId, view, extra = {}) {
  const { display = {}, hidden = [], emptyKeys, currentCycleId, saved } = extra;
  const [prefs, setPrefs] = useState(() => ({ layout: 'list', groupBy: 'status', sortField: 'updatedAt', sortDir: 'desc', ...read() }));
  const [filter, setFilter] = useState([]);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState([]);
  const patch = (p) => setPrefs((c) => { const n = { ...c, ...p }; try { kv.setItem(LS, JSON.stringify(n)); } catch { /* ignore */ } return n; });
  const viewFilter = BUILTIN[view] || (saved ? saved.filter.map(({ field, op, value }) => ({ field, op, value })) : []);
  const board = prefs.layout === 'board';
  const query = useMemo(() => ({
    teamId, search, groupBy: board ? 'status' : prefs.groupBy, sort: { field: prefs.sortField, dir: prefs.sortDir }, collapsed: board ? [] : collapsed,
    hideSubIssues: display.nested === 'hide', filter: { op: 'and', children: [...viewFilter, ...filter] }, completedWindow: display.completedWindow, showTriage: display.showTriage, now: NOW, currentCycleId,
    hiddenGroups: board ? [] : hidden, groupOrderDir: display.groupOrderDir, emptyKeys: display.showEmptyGroups && (board || prefs.groupBy === 'status') ? emptyKeys : undefined,
  }), [teamId, search, prefs, collapsed, filter, view, saved, display.nested, display.completedWindow, display.showTriage, display.groupOrderDir, display.showEmptyGroups, hidden, emptyKeys, currentCycleId]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggleGroup = (key) => setCollapsed((c) => (c.includes(key) ? c.filter((x) => x !== key) : [...c, key]));
  return { prefs, patch, filter, setFilter, search, setSearch, query, toggleGroup, setCollapsed };
}
