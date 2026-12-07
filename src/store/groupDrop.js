import { OTHER_PARENTS } from './queryEngine.js';

/** True when making `parentId` the parent of `issue` would create a cycle (F04 rule the drop respects). */
export function wouldCycle(issueId, parentId, all) {
  for (let id = parentId, n = 0; id && n < 50; id = all[id]?.parentId, n += 1) if (id === issueId) return true;
  return false;
}

/**
 * What a card dropped into a group column does (F08 9.4, F08b section 4). Returns {patch}, {dialog:'moveTeam', teamId}, {noop} or {error}.
 * `group` is a group row ({field, value, readOnly}); `all` maps id -> issue.
 */
export function dropPatch(issue, group, all = {}) {
  if (group.readOnly) return { error: 'This column is read-only. Move the issue to a named parent instead.' };
  const v = group.value;
  switch (group.field) {
    case 'parent':
      if (v === (issue.parentId || '')) return { noop: true };
      if (v === OTHER_PARENTS) return { error: 'This column is read-only.' };
      if (v && wouldCycle(issue.id, v, all)) return { error: 'That would make the issue its own ancestor.' };
      return { patch: { parentId: v || null } };
    case 'team': return v === issue.teamId ? { noop: true } : { dialog: 'moveTeam', teamId: v };
    case 'status': return v === issue.statusId ? { noop: true } : { patch: { statusId: v } };
    case 'assignee': return v === (issue.assigneeId || '') ? { noop: true } : { patch: { assigneeId: v || null } };
    case 'priority': return Number(v) === issue.priority ? { noop: true } : { patch: { priority: Number(v) } };
    case 'project': return v === (issue.projectId || '') ? { noop: true } : { patch: { projectId: v || null } };
    case 'cycle': return v === (issue.cycleId || '') ? { noop: true } : { patch: { cycleId: v || null } };
    case 'type': return v === issue.typeId ? { noop: true } : { patch: { typeId: v } };
    default: return { error: 'Cards cannot be dropped into this grouping.' };
  }
}

/** Board columns from query rows: [{ row, items }] in row order (collapsed groups keep their count in `row`). */
export function columnsOf(rows, entities) {
  const cols = [];
  for (const r of rows) { if (r.k === 'g') cols.push({ row: r, items: [] }); else if (cols.length && entities[r.id]) cols.at(-1).items.push(entities[r.id]); }
  return cols;
}

/** id -> "KEY Title" of every readable parent of the given issues (archived or missing parents are unreadable and left out: those children go to No parent). */
export function parentLabels(list, all) {
  const out = {};
  for (const i of list) { const p = i.parentId && all[i.parentId]; if (p && !p.archivedAt) out[p.id] = `${p.key} ${p.title}`; }
  return out;
}
