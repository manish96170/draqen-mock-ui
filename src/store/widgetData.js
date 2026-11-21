import { matchAst } from './queryEngine.js';

const WEEK = 7 * 86400000;
const DONE = ['completed', 'canceled'];
const RANGE = { '7d': 7, '30d': 30, '90d': 90 };
const SLA_DAYS = [30, 2, 7, 14, 30];

/** Issues the principal may see: admin sees all; others only their teams; customers/guests none. */
export function isVisible(issue, persona, members) {
  if (persona.kind !== 'staff') return false;
  if (persona.id === 'admin') return true;
  return (members.find((m) => m.id === persona.memberId)?.teamIds || []).includes(issue.teamId);
}

const fieldOf = { status: (i) => i.statusId, assignee: (i) => i.assigneeId || '', priority: (i) => String(i.priority), team: (i) => i.teamId, project: (i) => i.projectId || '', customer: (i) => i.customerId || '', type: (i) => i.typeId };

function groups(list, by, names, limit = 8) {
  const f = fieldOf[by] || fieldOf.status;
  const key = by === 'status' ? (i) => names.status?.[i.statusId] || i.statusId : f;
  const m = new Map();
  for (const i of list) { const e = m.get(key(i)) || { n: 0, ids: new Set() }; e.n++; e.ids.add(f(i)); m.set(key(i), e); }
  return [...m].sort((a, b) => b[1].n - a[1].n).slice(0, limit).map(([k, e]) => ({ id: k || 'none', label: by === 'status' ? k : names[by]?.[k] ?? (k || 'None'), value: e.n, leaves: [{ id: `dd-${by}`, field: by, op: 'in', value: [...e.ids] }] }));
}

function weeks(n, now, fn) {
  return Array.from({ length: n }, (_, k) => { const end = now - (n - 1 - k) * WEEK; return { id: `w${k}`, label: `W${k + 1}`, value: Math.round(fn(end - WEEK, end) * 10) / 10 }; });
}

/**
 * Evaluate one widget over the full issue list. Returns display data plus `hidden` (restricted issues matching, which the viewer cannot see).
 * ctx: {issues, visible(issue), names:{status:{},assignee:{},...}, global:{teamId,assigneeId,labelId,projectId,customerId,range}, now, worklogs}
 */
export function evalWidget(w, ctx) {
  const { issues, visible, names, global: g = {}, now } = ctx; const c = w.config || {};
  const inScope = issues.filter((i) => matchAst(i, c.filter?.length ? { op: 'and', children: c.filter } : null)
    && (!g.teamId || i.teamId === g.teamId) && (!g.assigneeId || i.assigneeId === g.assigneeId) && (!g.labelId || i.labelIds.includes(g.labelId))
    && (!g.projectId || i.projectId === g.projectId) && (!g.customerId || i.customerId === g.customerId));
  const seen = inScope.filter(visible); const hidden = inScope.length - seen.length;
  const open = seen.filter((i) => !DONE.includes(i.statusCategory));
  const days = RANGE[g.range || c.dateRange] || 30; const n = Math.max(2, Math.round(days / 7));
  const base = { hidden, total: seen.length };
  switch (w.type) {
    case 'kpi': {
      const cur = seen.filter((i) => now - Date.parse(i.createdAt) < days * 86400000).length;
      const prev = seen.filter((i) => { const a = now - Date.parse(i.createdAt); return a >= days * 86400000 && a < 2 * days * 86400000; }).length;
      return { ...base, value: c.filter?.length ? open.length : seen.length, delta: c.compare === 'prev' && prev ? Math.round(((cur - prev) / prev) * 100) : null, leaves: c.filter || [] };
    }
    case 'distribution': return { ...base, data: groups(open, c.groupBy, names) };
    case 'customer': return { ...base, data: groups(seen.filter((i) => i.customerId), 'customer', names) };
    case 'trend': return { ...base, data: weeks(n, now, (a, b) => seen.filter((i) => { const t = Date.parse(i.createdAt); return t >= a && t < b; }).length) };
    case 'burndown': return { ...base, data: weeks(n, now, (a, b) => seen.filter((i) => Date.parse(i.createdAt) <= b && (!DONE.includes(i.statusCategory) || Date.parse(i.updatedAt) > b)).length) };
    case 'flow': {
      const done = seen.filter((i) => i.statusCategory === 'completed');
      return { ...base, data: weeks(n, now, (a, b) => { const x = done.filter((i) => { const t = Date.parse(i.updatedAt); return t >= a && t < b; }); return x.length ? x.reduce((s, i) => s + (Date.parse(i.updatedAt) - Date.parse(i.createdAt)) / 86400000, 0) / x.length : 0; }), unit: 'd' };
    }
    case 'sla': {
      const st = { ok: 0, risk: 0, breached: 0 };
      for (const i of open) { const age = (now - Date.parse(i.createdAt)) / 86400000; const lim = SLA_DAYS[i.priority]; st[age > lim ? 'breached' : age > lim * 0.7 ? 'risk' : 'ok']++; }
      return { ...base, data: [{ id: 'ok', label: 'Within SLA', value: st.ok }, { id: 'risk', label: 'At risk', value: st.risk }, { id: 'breached', label: 'Breached', value: st.breached }] };
    }
    case 'filter_list': return { ...base, rows: open.toSorted((a, b) => a.priority - b.priority || Date.parse(a.createdAt) - Date.parse(b.createdAt)).slice(0, 6), leaves: c.filter || [] };
    case 'time': {
      const by = new Map(); const ids = new Set(seen.map((i) => i.id));
      for (const l of ctx.worklogs || []) if (ids.has(l.issueId) && now - Date.parse(l.at) < days * 86400000) by.set(l.memberId, (by.get(l.memberId) || 0) + l.minutes / 60);
      return { ...base, data: [...by].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => ({ id: k, label: names.assignee?.[k] || k, value: Math.round(v * 10) / 10 })) };
    }
    default: return base;
  }
}
