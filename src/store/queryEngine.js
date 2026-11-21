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
};

function groupInfo(by, meta) {
  const st = meta.statuses || {}, mem = meta.members || {};
  switch (by) {
    case 'status': return { key: (i) => i.statusId, title: (k) => st[k]?.name || k, order: (k) => st[k]?.order ?? 99, category: (k) => st[k]?.category };
    case 'assignee': return { key: (i) => i.assigneeId || '', title: (k) => mem[k] || 'Unassigned', order: (k) => (k ? 0 : 1) };
    case 'priority': return { key: (i) => String(i.priority), title: (k) => ['No priority', 'Urgent', 'High', 'Medium', 'Low'][Number(k)], order: (k) => PRIO_RANK[Number(k)] };
    case 'type': return { key: (i) => i.typeId, title: (k) => (meta.types || {})[k] || k, order: () => 0 };
    case 'project': return { key: (i) => i.projectId || '', title: (k) => (meta.projects || {})[k] || 'No project', order: (k) => (k ? 0 : 1) };
    default: return null;
  }
}

/**
 * @param {any[]} issues
 * @param {{filter?:any, search?:string, sort?:{field:string,dir:'asc'|'desc'}, groupBy?:string, collapsed?:string[], teamId?:string, hideSubIssues?:boolean}} q
 * @param {any} meta lookups for group titles/order
 */
export function runQuery(issues, q = {}, meta = {}) {
  const needle = (q.search || '').trim().toLowerCase();
  let list = issues.filter((i) => (!q.teamId || i.teamId === q.teamId) && (!q.hideSubIssues || !i.parentId) && matchAst(i, q.filter)
    && (!needle || i.title.toLowerCase().includes(needle) || i.key.toLowerCase().includes(needle)));
  const sort = q.sort || { field: 'updatedAt', dir: 'desc' };
  const cmp = CMP[sort.field] || CMP.updatedAt;
  const sign = sort.dir === 'asc' ? 1 : -1;
  list = list.toSorted((a, b) => sign * cmp(a, b));
  const g = groupInfo(q.groupBy, meta);
  if (!g) return { rows: list.map((i) => ({ k: 'i', id: i.id })), total: list.length };
  const groups = new Map();
  for (const i of list) { const k = g.key(i); (groups.get(k) || groups.set(k, []).get(k)).push(i.id); }
  const keys = [...groups.keys()].sort((a, b) => g.order(a) - g.order(b) || String(g.title(a)).localeCompare(String(g.title(b))));
  const collapsed = new Set(q.collapsed || []);
  const rows = [];
  for (const k of keys) {
    const ids = groups.get(k);
    rows.push({ k: 'g', key: `${q.groupBy}:${k}`, value: k, title: g.title(k), category: g.category?.(k), count: ids.length, field: q.groupBy, collapsed: collapsed.has(`${q.groupBy}:${k}`) });
    if (!collapsed.has(`${q.groupBy}:${k}`)) for (const id of ids) rows.push({ k: 'i', id });
  }
  return { rows, total: list.length };
}
