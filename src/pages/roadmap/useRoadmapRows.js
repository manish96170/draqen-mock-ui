import { useMemo } from 'react';
import { useProjectRows } from '../../planning/useProjectRows.js';

const TONE = { on_track: 'accent', at_risk: 'warning', off_track: 'danger' };

/** Filtered projects as Timeline rows plus dependency arrows between visible rows. */
export function useRoadmapRows({ plan, groupBy, filter, edit, team }) {
  const rows = useProjectRows({ plan, teamId: team, groupBy, filter, search: '', sort: { id: 'startDate', dir: 'asc' } });
  return useMemo(() => {
    const projects = rows.filter((r) => !r.group);
    const out = projects.map((p) => ({ id: p.id, name: p.name, start: p.startDate, end: p.targetDate, progress: p.pct, tone: plan.external ? 'accent' : TONE[p.health], locked: !edit || !!p.sharedBy,
      markers: p.milestones.map((m) => ({ date: m.target, label: m.name })), meta: p }));
    const ids = new Set(out.map((r) => r.id));
    return { rows: out, deps: plan.deps.filter((d) => ids.has(d.from) && ids.has(d.to)) };
  }, [rows, plan.deps, plan.external, edit]);
}
