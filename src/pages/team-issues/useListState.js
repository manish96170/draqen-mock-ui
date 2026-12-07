import { useMemo, useState } from 'react';
import { kv } from '../../store/kv.js';
import { NOW } from '../../data/prng.js';
import { effectiveGroup } from '../../store/groupOptions.js';
import { useSeeChips } from '../../facets/useSeeChips.js';
import { PREF_KEYS, applyDefault } from '../../store/displayDefault.js';

const LS = 'draqen-mock-list-prefs';
const read = () => { try { return JSON.parse(kv.getItem(LS) || '{}'); } catch { return {}; } };
const BUILTIN = { active: [{ field: 'statusCategory', op: 'in', value: ['started', 'unstarted'] }], backlog: [{ field: 'statusCategory', op: 'in', value: ['backlog', 'triage'] }] };

/**
 * View state for the issue list (layout/group/sort/filter/search/collapse). Layout, group and sort persist per user.
 * `extra` = {display, hidden: ['status:st-1'], emptyKeys, currentCycleId, saved}: display options, hidden groups and the saved view of a pinned tab.
 */
export function useListState(teamId, view, extra = {}) {
  const { display = {}, hidden = [], emptyKeys, currentCycleId, saved, parents, dd, ctx } = extra;
  const [stored, setPrefs] = useState(() => ({ layout: 'list', groupBy: 'status', sortField: 'updatedAt', sortDir: 'desc', ...read() }));
  const [filter, setFilter] = useState([]);
  const { see, add: addSeeChip, addMany: addSeeChips, remove: removeSee, leaves: seeLeaves } = useSeeChips();
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState([]);
  const prefs = useMemo(() => applyDefault(stored, dd?.def?.prefs, dd?.over), [stored, dd?.def, dd?.over]);
  const patch = (p) => { dd?.mark(Object.keys(p).filter((k) => PREF_KEYS.includes(k))); setPrefs((c) => { const n = { ...c, ...p }; try { kv.setItem(LS, JSON.stringify(n)); } catch { /* ignore */ } return n; }); };
  const viewFilter = BUILTIN[view] || (saved ? saved.filter.map(({ field, op, value }) => ({ field, op, value })) : []);
  const board = prefs.layout === 'board';
  const boardBy = effectiveGroup(prefs.boardGroup || 'status', { layout: prefs.layout }, 'status');
  const query = useMemo(() => ({
    teamId, search, groupBy: board ? boardBy : prefs.groupBy, parents: boardBy === 'parent' && board ? parents : undefined, sort: { field: prefs.sortField, dir: prefs.sortDir }, collapsed: board ? [] : collapsed,
    hideSubIssues: display.nested === 'hide' && !(board && boardBy === 'parent'), filter: { op: 'and', children: [...viewFilter, ...filter, ...seeLeaves] }, completedWindow: display.completedWindow, showTriage: display.showTriage, now: NOW, currentCycleId, ctx,
    hiddenGroups: board ? [] : hidden, groupOrderDir: display.groupOrderDir, emptyKeys: display.showEmptyGroups && (board || prefs.groupBy === 'status') ? emptyKeys : undefined,
  }), [teamId, search, prefs, boardBy, parents, collapsed, filter, see, view, saved, display.nested, display.completedWindow, display.showTriage, display.groupOrderDir, display.showEmptyGroups, hidden, emptyKeys, currentCycleId, ctx]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggleGroup = (key) => setCollapsed((c) => (c.includes(key) ? c.filter((x) => x !== key) : [...c, key]));
  const baseFilter = useMemo(() => ({ op: 'and', children: [...viewFilter, ...filter] }), [view, saved, filter]); // eslint-disable-line react-hooks/exhaustive-deps
  return { boardBy, baseFilter, see, addSeeChip, addSeeChips, removeSee, prefs, patch, filter, setFilter, search, setSearch, query, toggleGroup, setCollapsed };
}
