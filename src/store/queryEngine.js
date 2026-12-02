/** Pure local query engine: filter AST + search + sort + group -> flat row list. Runs in the worker (and sync in tests). */

const PRIO_RANK = [5, 1, 2, 3, 4];
const FIELD = {
  status: (i) => i.statusId, statusCategory: (i) => i.statusCategory, assignee: (i) => i.assigneeId || '', priority: (i) => String(i.priority),
  type: (i) => i.typeId, project: (i) => i.projectId || '', cycle: (i) => i.cycleId || '', team: (i) => i.teamId, customer: (i) => i.customerId || '',
};

function leafMatch(i, l) {
  let hit;
  if (l.field === 'label') hit = (i.labelIds || []).some((x) => l.value.includes(x));
  else hit = l.value.includes(FIELD[l.field]?.(i));
  return l.op === 'nin' ? !hit : hit;
}

export function matchAst(i, ast) {
  if (!ast) return true;
  if (ast.children) return ast.op === 'or' ? ast.children.some((c) => matchAst(i, c)) : ast.children.every((c) => matchAst(i, c));
  return leafMatch(i, ast);
}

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

function groupInfo(by, meta) {
  const st = meta.statuses || {}, mem = meta.members || {};
  switch (by) {
    case 'status': return { key: (i) => i.statusId, title: (k) => st[k]?.name || k, order: (k) => st[k]?.order ?? 99, category: (k) => st[k]?.category };
    case 'assignee': return { key: (i) => i.assigneeId || '', title: (k) => mem[k] || 'Unassigned', order: (k) => (k ? 0 : 1) };
    case 'statusType': return { key: (i) => i.statusCategory, title: (k) => CAT_NAME[k] || k, order: (k) => CAT_ORDER.indexOf(k), category: (k) => k };
    case 'cycle': return { key: (i) => i.cycleId || '', title: (k) => (meta.cycles || {})[k] || 'No cycle', order: (k) => (k ? 0 : 1) };
    case 'priority': return { key: (i) => String(i.priority), title: (k) => ['No priority', 'Urgent', 'High', 'Medium', 'Low'][Number(k)], order: (k) => PRIO_RANK[Number(k)] };
    case 'type': return { key: (i) => i.typeId, title: (k) => (meta.types || {})[k] || k, order: () => 0 };
    case 'project': return { key: (i) => i.projectId || '', title: (k) => (meta.projects || {})[k] || 'No project', order: (k) => (k ? 0 : 1) };
    default: return null;
  }
}

/**
 * @param {any[]} issues
 * @param {{includeArchived?:boolean, showTriage?:boolean, completedWindow?:string, now?:number, currentCycleId?:string, emptyKeys?:string[], hiddenGroups?:string[], groupOrderDir?:'asc'|'desc', filter?:any, search?:string, sort?:{field:string,dir:'asc'|'desc'}, groupBy?:string, collapsed?:string[], teamId?:string, hideSubIssues?:boolean}} q
 * @param {any} meta lookups for group titles/order
 */
export function runQuery(issues, q = {}, meta = {}) {
  const needle = (q.search || '').trim().toLowerCase();
  let list = issues.filter((i) => (!q.teamId || i.teamId === q.teamId) && (!q.hideSubIssues || !i.parentId) && matchAst(i, q.filter)
    && (q.includeArchived || !i.archivedAt) && (q.showTriage !== false || i.statusCategory !== 'triage') && completedOk(i, q)
    && (!needle || i.title.toLowerCase().includes(needle) || i.key.toLowerCase().includes(needle)));
  const sort = q.sort || { field: 'updatedAt', dir: 'desc' };
  const cmp = CMP[sort.field] || CMP.updatedAt;
  const sign = sort.dir === 'asc' ? 1 : -1;
  list = list.toSorted((a, b) => sign * cmp(a, b));
  const g = groupInfo(q.groupBy, meta);
  if (!g) return { rows: list.map((i) => ({ k: 'i', id: i.id })), total: list.length };
  const groups = new Map();
  for (const i of list) { const k = g.key(i); (groups.get(k) || groups.set(k, []).get(k)).push(i.id); }
  for (const k of q.emptyKeys || []) if (!groups.has(k)) groups.set(k, []);
  const dir = q.groupOrderDir === 'desc' ? -1 : 1;
  const keys = [...groups.keys()].filter((k) => !(q.hiddenGroups || []).includes(`${q.groupBy}:${k}`)).sort((a, b) => dir * (g.order(a) - g.order(b) || String(g.title(a)).localeCompare(String(g.title(b)))));
  const collapsed = new Set(q.collapsed || []);
  const rows = [];
  for (const k of keys) {
    const ids = groups.get(k);
    rows.push({ k: 'g', key: `${q.groupBy}:${k}`, value: k, title: g.title(k), category: g.category?.(k), count: ids.length, field: q.groupBy, collapsed: collapsed.has(`${q.groupBy}:${k}`) });
    if (!collapsed.has(`${q.groupBy}:${k}`)) for (const id of ids) rows.push({ k: 'i', id });
  }
  return { rows, total: list.length };
}
