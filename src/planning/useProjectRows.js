import { useMemo } from 'react';
import { rollup } from '../store/planning.js';
import { getProjectStatuses } from '../store/structure.js';

import { PRIORITIES } from '../ui-kit/PriorityIcon/index.jsx';

const lead = (m, id) => m.find((x) => x.id === id)?.name || 'No lead';
export const GROUP_BY = { none: () => null, status: (p) => getProjectStatuses(true).find((s) => s.id === p.status)?.name, lead: (p, m) => lead(m, p.leadId),
  health: (p) => ({ on_track: 'On track', at_risk: 'At risk', off_track: 'Off track' })[p.health], priority: (p) => PRIORITIES[p.priority], team: (p, _m, teams) => teams.find((t) => t.id === p.teamIds[0])?.name };

/** Projects as table rows (filters, search, sort, grouping with header rows, progress from issue rollups). */
export function useProjectRows({ plan, teamId, groupBy, filter, search, sort }) {
  const { projects, issues, members, teams } = plan;
  return useMemo(() => {
    const byProject = {};
    for (const i of issues) if (i.projectId) (byProject[i.projectId] ||= []).push(i);
    const match = (p) => filter.every((f) => { const v = { status: [p.status], lead: [p.leadId], health: [p.health], priority: [String(p.priority)], label: p.labelIds, team: p.teamIds }[f.field] || []; const hit = f.value.some((x) => v.includes(x)); return f.op === 'nin' ? !hit : hit; });
    let rows = projects.filter((p) => (!teamId || p.teamIds.includes(teamId)) && match(p) && p.name.toLowerCase().includes(search.toLowerCase()))
      .map((p) => ({ ...p, pct: rollup(byProject[p.id] || []).total ? rollup(byProject[p.id]).pct : p.progress, issueCount: (byProject[p.id] || []).length }));
    const dir = sort.dir === 'asc' ? 1 : -1;
    rows = rows.sort((a, b) => (a[sort.id] > b[sort.id] ? dir : a[sort.id] < b[sort.id] ? -dir : 0));
    if (groupBy === 'none') return rows;
    const groups = new Map();
    for (const r of rows) { const g = GROUP_BY[groupBy](r, members, teams) || '—'; (groups.get(g) || groups.set(g, []).get(g)).push(r); }
    return [...groups].flatMap(([g, list]) => [{ id: `g:${g}`, group: g, count: list.length }, ...list]);
  }, [projects, issues, members, teams, teamId, groupBy, filter, search, sort]);
}
