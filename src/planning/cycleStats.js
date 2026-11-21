import { rollup } from '../store/planning.js';
import { NOW, DAY } from '../data/prng.js';

export const cycleIssues = (issues, cycle, teamId) => issues.filter((i) => i.cycleId === cycle.id && i.teamId === teamId);
export const isOpen = (i) => i.statusCategory !== 'completed' && i.statusCategory !== 'canceled';
export const daysLeft = (c) => Math.max(0, Math.ceil((Date.parse(c.endsAt) - NOW) / DAY));

/** Points per assignee for a list of issues. */
export const loadByMember = (list) => list.reduce((m, i) => (i.assigneeId ? { ...m, [i.assigneeId]: (m[i.assigneeId] || 0) + (i.estimate || 1) } : m), {});

/** Cycle rollup: scope/done counts and points, capacity for the team's members, and the burndown series. */
export function cycleStats(cycle, list, memberIds) {
  const r = rollup(list);
  const capacity = memberIds.reduce((n, id) => n + (cycle.capacity[id] || 0), 0);
  const total = cycle.remaining.length;
  const elapsed = cycle.state === 'current' ? Math.min(total, Math.max(1, Math.round(((NOW - Date.parse(cycle.startsAt)) / DAY)))) : cycle.state === 'past' ? total : 0;
  const scale = r.points / (cycle.remaining[0] || 1);
  return { ...r, capacity, elapsed,
    ideal: cycle.remaining.map((_, k) => Math.round(r.points * (1 - k / (total - 1)))),
    actual: cycle.remaining.map((v, k) => (k < elapsed ? Math.max(0, Math.round(v * scale)) : null)) };
}
