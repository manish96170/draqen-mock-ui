/** Relations, manual order and label suggestions (spec 3.10, 3.11, 3.15, 4.4). Pure. */
export const INVERSE = { blocks: 'blocked_by', blocked_by: 'blocks', relates: 'relates', duplicate: 'duplicated_by', duplicated_by: 'duplicate' };
export const RELATION_LABEL = { blocks: 'Blocks', blocked_by: 'Blocked by', relates: 'Related to', duplicate: 'Duplicate of', duplicated_by: 'Duplicated by' };

const without = (list = [], id) => list.filter((r) => r.id !== id);
/** Would `type` from a to b close a loop of blocking relations (relation_cycle)? */
export function wouldCycle(all, aId, bId, type) {
  if (type !== 'blocks' && type !== 'blocked_by') return false;
  const [from, to] = type === 'blocks' ? [aId, bId] : [bId, aId];
  const byId = new Map(all.map((i) => [i.id, i]));
  const seen = new Set();
  const stack = [to];
  while (stack.length) {
    const id = stack.pop();
    if (id === from) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    (byId.get(id)?.relations || []).filter((r) => r.type === 'blocks').forEach((r) => stack.push(r.id));
  }
  return false;
}
/** Both sides of a relation as issue patches. One relation per pair: a new type replaces the old one. */
export function relationPatches(a, b, type) {
  return [{ id: a.id, patch: { relations: [...without(a.relations, b.id), { type, id: b.id }] } }, { id: b.id, patch: { relations: [...without(b.relations, a.id), { type: INVERSE[type], id: a.id }] } }];
}
export const removeRelationPatches = (a, b) => [{ id: a.id, patch: { relations: without(a.relations, b.id) } }, { id: b.id, patch: { relations: without(b.relations, a.id) } }];

/** Manual order: `order` falls back to the issue number. Returns patches for top, up, down or bottom within `group` (issues of one group, any order). */
export const orderOf = (i) => i.order ?? i.number;
export function reorderPatches(group, id, dir) {
  const list = group.toSorted((a, b) => orderOf(a) - orderOf(b));
  const at = list.findIndex((i) => i.id === id);
  if (at < 0) return [];
  if (dir === 'top') return at === 0 ? [] : [{ id, patch: { order: orderOf(list[0]) - 1 } }];
  if (dir === 'bottom') return at === list.length - 1 ? [] : [{ id, patch: { order: orderOf(list.at(-1)) + 1 } }];
  const other = list[dir === 'up' ? at - 1 : at + 1];
  return other ? [{ id, patch: { order: orderOf(other) } }, { id: other.id, patch: { order: orderOf(list[at]) } }] : [];
}

const words = (t) => new Set(String(t).toLowerCase().match(/[a-z0-9]{3,}/g) || []);
/** Up to 5 labels from same-team issues with similar titles; empty for titles under 3 characters (spec 4.4). */
export function suggestLabels(issue, all, labels, limit = 5) {
  if (!issue || String(issue.title).trim().length < 3) return [];
  const mine = words(issue.title);
  const score = new Map();
  for (const x of all) {
    if (x.id === issue.id || x.teamId !== issue.teamId) continue;
    const hit = [...words(x.title)].filter((w) => mine.has(w)).length;
    if (hit) (x.labelIds || []).forEach((l) => score.set(l, (score.get(l) || 0) + hit));
  }
  const applied = new Set(issue.labelIds || []);
  return [...score].filter(([l]) => !applied.has(l)).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([l]) => labels.find((x) => x.id === l)).filter(Boolean);
}
