import { useMemo, useState } from 'react';
import { kv } from '../../store/kv.js';

const LS = 'draqen-mock-list-prefs';
const read = () => { try { return JSON.parse(kv.getItem(LS) || '{}'); } catch { return {}; } };

/** View state for the issue list (layout/group/sort/filter/search/collapse). Layout+group persist per user. */
export function useListState(teamId, view) {
  const [prefs, setPrefs] = useState(() => ({ layout: 'list', groupBy: 'status', sortField: 'updatedAt', sortDir: 'desc', ...read() }));
  const [filter, setFilter] = useState([]);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState([]);
  const patch = (p) => setPrefs((c) => { const n = { ...c, ...p }; try { kv.setItem(LS, JSON.stringify(n)); } catch { /* ignore */ } return n; });
  const viewFilter = view === 'active' ? [{ field: 'statusCategory', op: 'in', value: ['started', 'unstarted'] }] : view === 'backlog' ? [{ field: 'statusCategory', op: 'in', value: ['backlog', 'triage'] }] : [];
  const query = useMemo(() => ({
    teamId, search, groupBy: prefs.layout === 'board' ? 'status' : prefs.groupBy, sort: { field: prefs.sortField, dir: prefs.sortDir },
    collapsed: prefs.layout === 'board' ? [] : collapsed, hideSubIssues: false, filter: { op: 'and', children: [...viewFilter, ...filter] },
  }), [teamId, search, prefs, collapsed, filter, view]); // eslint-disable-line react-hooks/exhaustive-deps
  const toggleGroup = (key) => setCollapsed((c) => (c.includes(key) ? c.filter((x) => x !== key) : [...c, key]));
  return { prefs, patch, filter, setFilter, search, setSearch, query, toggleGroup };
}
