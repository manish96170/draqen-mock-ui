import { keysOf } from './insights.js';

const DATE_FACETS = ['created_date', 'completed_date', 'due_date'];

/**
 * Facet counts of a view (spec F07b): per-value counts of the issues the viewer already sees, so numbers equal the list.
 * Order: count desc, label asc, key asc. At most `limit` values, the rest are summed into Other (distinct issues). No value is its own row.
 */
export const FACETS = [['assignee', 'Assignees'], ['label', 'Labels'], ['priority', 'Priority'], ['project', 'Projects'], ['team', 'Teams'], ['status', 'Status'], ['cycle', 'Cycle']];
export const FACET_LIMIT = 50;
export const MAX_SEE_CHIPS = 5;
const FIELD = { assignee: 'assignee', label: 'label', priority: 'priority', project: 'project', team: 'team', status: 'status', cycle: 'cycle', statusType: 'statusCategory', creator: 'creator', type: 'type' };
const PRESENT = { assignee: (i) => [i.assigneeId], creator: (i) => [i.creatorId], project: (i) => [i.projectId], cycle: (i) => [i.cycleId], label: (i) => i.labelIds || [], status: (i) => [i.statusId], statusType: (i) => [i.statusCategory], type: (i) => [i.typeId], priority: (i) => [String(i.priority)], team: (i) => [i.teamId] };
/** Values present among `issues` for a facet: the "No value" chip is `nin` of all of them. */
export const presentValues = (issues, facet) => [...new Set(issues.flatMap(PRESENT[facet] || (() => [])).filter(Boolean))];

const keys = (i, facet, lk) => (facet === 'team' ? [{ key: i.teamId || '_none', label: i.teamId ? lk.teams?.[i.teamId] || i.teamId : 'No value' }] : keysOf(i, facet, lk));

export function computeFacet(issues, facet, lk, limit = FACET_LIMIT) {
  const cells = new Map();
  let none = 0;
  for (const i of issues) {
    const seen = new Set();
    for (const k of keys(i, facet, lk)) {
      if (seen.has(k.key)) continue;
      seen.add(k.key);
      if (k.key === '_none') { none += 1; continue; }
      const c = cells.get(k.key) || cells.set(k.key, { key: k.key, label: k.label, count: 0, ids: new Set() }).get(k.key);
      c.count += 1; c.ids.add(i.id);
    }
  }
  const sorted = [...cells.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label) || a.key.localeCompare(b.key));
  const values = sorted.slice(0, limit).map(({ key, label, count }) => ({ key, label, count }));
  const cut = sorted.slice(limit);
  const other = cut.length ? { key: 'other', label: 'Other', count: new Set(cut.flatMap((c) => [...c.ids])).size } : null;
  return { facet, values, other, none: none ? { key: 'none', label: 'No value', count: none } : null, truncated: cut.length > 0, total: issues.length };
}

/** The filter leaf a "See issues" chip adds. "No value" has no filter leaf in the mock engine for multi-valued facets, so it is `nin` of every present value. */
export function seeLeaf(facet, key, present = [], range) {
  if (DATE_FACETS.includes(facet)) return key === 'none' ? { field: facet, op: 'null', value: true, transient: true } : { field: facet, op: 'between', value: [range.from, range.to], transient: true };
  if (key === 'none') return { field: FIELD[facet], op: 'nin', value: present, transient: true };
  return { field: FIELD[facet], op: 'in', value: [key], transient: true };
}

/** Adds a chip: one chip per facet (a new value replaces it), at most MAX_SEE_CHIPS; returns null when the limit is hit. */
export function addSee(chips, chip) {
  const rest = chips.filter((c) => c.facet !== chip.facet);
  return rest.length >= MAX_SEE_CHIPS ? null : [...rest, chip];
}
