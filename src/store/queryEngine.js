import { sumEstimate } from './groupTotal.js';
import { addedToCycle } from './cycleMembership.js';

/** Pure local query engine: filter AST + search + sort + group -> flat row list. Runs in the worker (and sync in tests). */

const PRIO_RANK = [5, 1, 2, 3, 4];
const FIELD = {
  status: (i) => i.statusId, statusCategory: (i) => i.statusCategory, assignee: (i) => i.assigneeId || '', creator: (i) => i.creatorId || '', priority: (i) => String(i.priority),
  type: (i) => i.typeId, project: (i) => i.projectId || '', cycle: (i) => i.cycleId || '', team: (i) => i.teamId, customer: (i) => i.customerId || '', id: (i) => i.id,
  auto_closed: (i) => String(i.closedOrigin === 'auto_close'), added_to_cycle: (i, ctx) => addedToCycle(i, ctx?.cycleStarts),
};
/** Relation filter keys (F07c 4.1) and the stored relation type each one reads. */
export const RELATION_KEYS = { blocked_by: 'blocked_by', blocking: 'blocks', related_to: 'relates', duplicate_of: 'duplicate' };

/**
 * Relation key: the far end counts only when the viewer can read it (here: it is in the store and not archived), so a restricted far end never matches.
 * `some` = at least one readable far end; `none` and `null: true` = no readable far end (an unreadable one is not revealed, RULE-2); `null: false` = some.
 */
function relationMatch(i, l, ctx) {
  const far = (i.relations || []).filter((r) => r.type === RELATION_KEYS[l.field]).map((r) => ctx?.issue?.(r.id)).filter((o) => o && !o.archivedAt);
  const some = far.length > 0;
  return l.op === 'some' || (l.op === 'null' && l.value === false) ? some : !some;
}

/** Date axes of the insights click-to-filter chips (F08c 7): created and completed are instants (the mock's completion time is `updatedAt`), due is a calendar date. */
const DATE_FIELD = { created_date: (i) => i.createdAt, completed_date: (i) => (i.statusCategory === 'completed' ? i.updatedAt : null), due_date: (i) => i.dueDate };
function dateMatch(i, l) {
  const v = DATE_FIELD[l.field](i);
  if (l.op === 'null') return v == null;
  if (v == null) return false;
  const [from, to] = l.value;
  return typeof from === 'string' ? v.slice(0, 10) >= from && v.slice(0, 10) < to : Date.parse(v) >= from && Date.parse(v) < to;
}

function leafMatch(i, l, ctx) {
  if (DATE_FIELD[l.field]) return dateMatch(i, l);
  if (RELATION_KEYS[l.field]) return relationMatch(i, l, ctx);
  let hit;
  if (l.field === 'label') hit = (i.labelIds || []).some((x) => l.value.includes(x));
  else if (l.field === 'release') hit = l.value.some((r) => ctx?.releases?.[r]?.includes(i.id));
  else hit = l.value.includes(FIELD[l.field]?.(i, ctx));
  return l.op === 'nin' ? !hit : hit;
}

/** `ctx` = {issue(id), cycleStarts: {cycleId: ms}, releases: {releaseId: [issueId]}} for the keys that look beyond the issue itself. */
export function matchAst(i, ast, ctx) {
  if (!ast) return true;
  if (ast.children) return ast.op === 'or' ? ast.children.some((c) => matchAst(i, c, ctx)) : ast.children.every((c) => matchAst(i, c, ctx));
  return leafMatch(i, ast, ctx);
}
const usesRelations = (ast) => !!ast && (ast.children ? ast.children.some(usesRelations) : !!RELATION_KEYS[ast.field]);

const CMP = {
  updatedAt: (a, b) => (a.updatedAt < b.updatedAt ? -1 : a.updatedAt > b.updatedAt ? 1 : 0),
  createdAt: (a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0),
  priority: (a, b) => PRIO_RANK[a.priority] - PRIO_RANK[b.priority],
  title: (a, b) => a.title.localeCompare(b.title),
  key: (a, b) => a.number - b.number,
  manual: (a, b) => (a.order ?? a.number) - (b.order ?? b.number),
};
const CAT_ORDER = ['triage', 'backlog', 'unstarted', 'started', 'completed', 'canceled'];
const CAT_NAME = { triage: 'Triage', backlog: 'Backlog', unstarted: 'Todo', started: 'In progress', completed: 'Done', canceled: 'Canceled' };
const WINDOW_DAYS = { '1d': 1, '7d': 7, '30d': 30 };
/** Completed issues display option (spec issue-list-surfaces 5): all, a time window, the current cycle, or none. */
function completedOk(i, q) {
  const w = q.completedWindow;
  if (!w || w === 'all' || (i.statusCategory !== 'completed' && i.statusCategory !== 'canceled')) return true;
  if (w === 'none') return false;
  if (w === 'current_cycle') return !!q.currentCycleId && i.cycleId === q.currentCycleId;
  return Date.parse(i.updatedAt) >= (q.now ?? Date.now()) - WINDOW_DAYS[w] * 86400000;
}

export const PARENT_CAP = 200;
/** Parent grouping (F08b RULE-1): one column per readable parent with a matching child, at most `cap` then "Other parents" (read-only); no parent or an unreadable parent -> No parent. */
function parentInfo(list, q) {
  const names = q.parents || {};
  const n = new Map();
  for (const i of list) if (i.parentId && names[i.parentId]) n.set(i.parentId, (n.get(i.parentId) || 0) + 1);
  const keep = new Set([...n].sort((a, b) => b[1] - a[1] || String(names[a[0]]).localeCompare(String(names[b[0]])) || a[0].localeCompare(b[0])).slice(0, q.parentCap ?? PARENT_CAP).map(([id]) => id));
  const key = (i) => (i.parentId && names[i.parentId] ? (keep.has(i.parentId) ? i.parentId : OTHER_PARENTS) : '');
  return { key, title: (k) => (k === OTHER_PARENTS ? 'Other parents' : k ? names[k] : 'No parent'), order: (k) => (k === OTHER_PARENTS ? 2 : k ? 0 : 1), readOnly: (k) => k === OTHER_PARENTS };
}
export const OTHER_PARENTS = '_other';

function groupInfo(by, meta, q, list) {
  const st = meta.statuses || {}, mem = meta.members || {};
  switch (by) {
    case 'status': return { key: (i) => i.statusId, title: (k) => st[k]?.name || k, order: (k) => st[k]?.order ?? 99, category: (k) => st[k]?.category };
    case 'assignee': return { key: (i) => i.assigneeId || '', title: (k) => mem[k] || 'Unassigned', order: (k) => (k ? 0 : 1) };
    case 'statusType': return { key: (i) => i.statusCategory, title: (k) => CAT_NAME[k] || k, order: (k) => CAT_ORDER.indexOf(k), category: (k) => k };
    case 'cycle': return { key: (i) => i.cycleId || '', title: (k) => (meta.cycles || {})[k] || 'No cycle', order: (k) => (k ? 0 : 1) };
    case 'priority': return { key: (i) => String(i.priority), title: (k) => ['No priority', 'Urgent', 'High', 'Medium', 'Low'][Number(k)], order: (k) => PRIO_RANK[Number(k)] };
    case 'type': return { key: (i) => i.typeId, title: (k) => (meta.types || {})[k] || k, order: () => 0 };
    case 'project': return { key: (i) => i.projectId || '', title: (k) => (meta.projects || {})[k] || 'No project', order: (k) => (k ? 0 : 1) };
    case 'team': return { key: (i) => i.teamId, title: (k) => (meta.teams || {})[k] || k, order: () => 0 };
    case 'parent': return parentInfo(list, q);
    default: return null;
  }
}

/**
 * @param {any[]} issues
 * @param {{includeArchived?:boolean, showTriage?:boolean, completedWindow?:string, now?:number, currentCycleId?:string, emptyKeys?:string[], hiddenGroups?:string[], groupOrderDir?:'asc'|'desc', filter?:any, search?:string, sort?:{field:string,dir:'asc'|'desc'}, groupBy?:string, collapsed?:string[], teamId?:string, hideSubIssues?:boolean, parents?:Record<string,string>, parentCap?:number}} q
 * @param {any} meta lookups for group titles/order
 */
export function runQuery(issues, q = {}, meta = {}) {
  const needle = (q.search || '').trim().toLowerCase();
  const byId = usesRelations(q.filter) ? new Map(issues.map((i) => [i.id, i])) : null;
  const ctx = { ...q.ctx, issue: (id) => byId?.get(id) };
  let list = issues.filter((i) => (!q.teamId || i.teamId === q.teamId) && (q.groupBy === 'parent' || !q.hideSubIssues || !i.parentId) && matchAst(i, q.filter, ctx)
    && (q.includeArchived || !i.archivedAt) && (q.showTriage !== false || i.statusCategory !== 'triage') && completedOk(i, q)
    && (!needle || i.title.toLowerCase().includes(needle) || i.key.toLowerCase().includes(needle)));
  const sort = q.sort || { field: 'updatedAt', dir: 'desc' };
  const cmp = CMP[sort.field] || CMP.updatedAt;
  const sign = sort.dir === 'asc' ? 1 : -1;
  list = list.toSorted((a, b) => sign * cmp(a, b));
  const g = groupInfo(q.groupBy, meta, q, list);
  if (!g) return { rows: list.map((i) => ({ k: 'i', id: i.id })), total: list.length };
  const groups = new Map();
  for (const i of list) { const k = g.key(i); (groups.get(k) || groups.set(k, []).get(k)).push(i); }
  for (const k of q.emptyKeys || []) if (!groups.has(k)) groups.set(k, []);
  const dir = q.groupOrderDir === 'desc' ? -1 : 1;
  const keys = [...groups.keys()].filter((k) => !(q.hiddenGroups || []).includes(`${q.groupBy}:${k}`)).sort((a, b) => dir * (g.order(a) - g.order(b) || String(g.title(a)).localeCompare(String(g.title(b)))));
  const collapsed = new Set(q.collapsed || []);
  const rows = [];
  for (const k of keys) {
    const members = groups.get(k);
    const ids = members.map((i) => i.id);
    rows.push({ k: 'g', key: `${q.groupBy}:${k}`, value: k, title: g.title(k), category: g.category?.(k), count: ids.length, ...sumEstimate(members), field: q.groupBy, collapsed: collapsed.has(`${q.groupBy}:${k}`), ...(g.readOnly?.(k) ? { readOnly: true } : {}) });
    if (!collapsed.has(`${q.groupBy}:${k}`)) for (const id of ids) rows.push({ k: 'i', id });
  }
  return { rows, total: list.length };
}
