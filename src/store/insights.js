/**
 * View insights aggregation (spec issue-list-surfaces 6), computed locally over the issues the view shows (the viewer's own result set, so numbers equal the list).
 * Lead time, cycle time and time in status are mock approximations: the seed has no status history, so they use created and updated dates.
 */
export const MEASURES = [['count', 'Issue count'], ['cycle_time', 'Cycle time (days)'], ['lead_time', 'Lead time (days)'], ['age', 'Issue age (days)'], ['time_in_status', 'Time in status (days)'], ['effort', 'Effort (sum of estimates)'], ['triage_time', 'Triage time (days)']];
/** Measures with a duration value: they can be drawn as a scatterplot with percentiles (F08c 4.1). */
export const TIME_MEASURES = ['cycle_time', 'lead_time', 'age', 'time_in_status', 'triage_time'];
export const SLICES = [['status', 'Status'], ['statusType', 'Status type'], ['assignee', 'Assignee'], ['creator', 'Creator'], ['priority', 'Priority'], ['label', 'Label'], ['project', 'Project'], ['cycle', 'Cycle'], ['type', 'Issue type'],
  ['created', 'Created date'], ['completed', 'Completed date'], ['due', 'Due date']];
export const DATE_SLICES = ['created', 'completed', 'due'];
export const SEGMENTS = SLICES.filter(([k]) => !DATE_SLICES.includes(k));
export const MAX_BUCKETS = 200;
export const MAX_SEGMENTS = 12;
const DAY = 86400000;
const PRIO = ['No priority', 'Urgent', 'High', 'Medium', 'Low'];
const CAT = { triage: 'Triage', backlog: 'Backlog', unstarted: 'Todo', started: 'In progress', completed: 'Done', canceled: 'Canceled' };

const localDate = (iso, tz) => (iso.length === 10 || !tz || tz === 'UTC' ? iso.slice(0, 10) : new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso)));
/** Monday of the week of an ISO timestamp or date, as a calendar date in `tz` (the workspace time zone; UTC when absent). */
export const weekOf = (iso, tz) => { const d = new Date(`${localDate(iso, tz)}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
/** Keys (and labels) of an issue on one axis; label slices fan out, an empty value is "No value". */
export function keysOf(i, axis, lk) {
  const one = (k, label) => [{ key: k || '_none', label: k ? label : 'No value' }];
  switch (axis) {
    case 'status': return one(i.statusId, lk.statuses[i.statusId]?.name || i.statusId);
    case 'statusType': return one(i.statusCategory, CAT[i.statusCategory]);
    case 'assignee': return one(i.assigneeId, lk.members[i.assigneeId]);
    case 'creator': return one(i.creatorId, lk.members[i.creatorId]);
    case 'priority': return [{ key: String(i.priority), label: PRIO[i.priority] }];
    case 'label': return (i.labelIds || []).length ? i.labelIds.map((l) => ({ key: l, label: lk.labels[l] || l })) : one(null);
    case 'project': return one(i.projectId, lk.projects[i.projectId]);
    case 'cycle': return one(i.cycleId, lk.cycles[i.cycleId]);
    case 'type': return one(i.typeId, lk.types[i.typeId]);
    case 'created': return one(i.createdAt && weekOf(i.createdAt, lk.timezone), i.createdAt && `Week of ${weekOf(i.createdAt, lk.timezone)}`);
    case 'completed': return i.statusCategory === 'completed' ? one(weekOf(i.updatedAt, lk.timezone), `Week of ${weekOf(i.updatedAt, lk.timezone)}`) : [];
    case 'due': return one(i.dueDate && weekOf(i.dueDate), i.dueDate && `Week of ${weekOf(i.dueDate)}`);
    default: return [];
  }
}
export const days = (a, b) => Math.max(0, (Date.parse(b) - Date.parse(a)) / DAY);
export function measureOf(i, m, now) {
  if (m === 'count') return 1;
  if (m === 'effort') return i.estimate || 0;
  if (m === 'age') return days(i.createdAt, new Date(now).toISOString());
  if (m === 'time_in_status') return days(i.updatedAt, new Date(now).toISOString());
  if (m === 'triage_time') return i.triageEnteredAt && i.triagedAt ? days(i.triageEnteredAt, i.triagedAt) : null;
  if (i.statusCategory !== 'completed') return null;
  return m === 'lead_time' ? days(i.createdAt, i.updatedAt) : Math.max(0, days(i.createdAt, i.updatedAt) - 1);
}
const round = (n) => Math.round(n * 10) / 10;
const cap = (list, max, valueOf) => (list.length <= max ? list : [...list.toSorted((a, b) => valueOf(b) - valueOf(a)).slice(0, max - 1), { key: '_other', label: 'Other', other: list.toSorted((a, b) => valueOf(b) - valueOf(a)).slice(max - 1) }]);

/** `lk` = {statuses:{id:{name}}, members:{}, labels:{}, projects:{}, cycles:{}, types:{}}. Returns {total, buckets:[{key,label,value,by}], segments:[{key,label}], truncated}. */
export function computeInsights(issues, { measure = 'count', slice = 'status', segment = 'none', now = Date.now(), hideEmptySegment = false }, lk) {
  const cells = new Map();
  const segTotals = new Map();
  for (const i of issues) {
    const v = measureOf(i, measure, now);
    if (v == null) continue;
    for (const s of keysOf(i, slice, lk)) {
      const c = cells.get(s.key) || cells.set(s.key, { key: s.key, label: s.label, sum: 0, n: 0, by: {} }).get(s.key);
      const segs = segment === 'none' ? [{ key: '_', label: 'All' }] : keysOf(i, segment, lk);
      for (const g of segs) { const b = c.by[g.key] || (c.by[g.key] = { sum: 0, n: 0, label: g.label }); b.sum += v; b.n += 1; segTotals.set(g.key, { key: g.key, label: g.label, v: (segTotals.get(g.key)?.v || 0) + v }); }
      c.sum += v; c.n += 1;
    }
  }
  const val = (sum, n) => (measure === 'count' || measure === 'effort' ? sum : n ? round(sum / n) : 0);
  let segList = segment === 'none' ? [] : [...segTotals.values()].filter((s) => !(hideEmptySegment && s.key === '_none'));
  const segCapped = cap(segList, MAX_SEGMENTS, (s) => s.v);
  const other = new Set(segCapped.find((s) => s.other)?.other.map((s) => s.key) || []);
  segList = segCapped.map(({ key, label, other: o }) => (o ? { key, label, otherN: o.length } : { key, label }));
  const bucketOf = (c) => {
    const by = {};
    for (const [k, b] of Object.entries(c.by)) { const key = other.has(k) ? '_other' : k; const t = by[key] || (by[key] = { sum: 0, n: 0 }); t.sum += b.sum; t.n += b.n; }
    return { key: c.key, label: c.label, value: val(c.sum, c.n), by: segment === 'none' ? undefined : Object.fromEntries(Object.entries(by).map(([k, t]) => [k, val(t.sum, t.n)])), sum: c.sum, n: c.n };
  };
  const sorted = [...cells.values()].map(bucketOf).toSorted((a, b) => (DATE_SLICES.includes(slice) ? a.key.localeCompare(b.key) : b.value - a.value));
  const buckets = cap(sorted, MAX_BUCKETS, (b) => b.value).map((b) => (b.other ? { key: '_other', label: 'Other', otherN: b.other.length, value: val(b.other.reduce((n, x) => n + x.sum, 0), b.other.reduce((n, x) => n + x.n, 0)) } : b));
  const footers = { unestimated: measure === 'effort' ? issues.filter((i) => i.estimate == null).length : 0, stillInTriage: measure === 'triage_time' ? issues.filter((i) => i.triageEnteredAt && !i.triagedAt).length : 0 };
  return { total: issues.length, footers, buckets, segments: segList, truncated: { slices: sorted.length > MAX_BUCKETS, segments: segTotals.size > MAX_SEGMENTS } };
}
export const toCsv = (data) => [['Slice', 'Value', ...data.segments.map((s) => s.label)], ...data.buckets.map((b) => [b.label, b.value, ...data.segments.map((s) => b.by?.[s.key] || 0)])].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
export const toMarkdownTable = (data) => { const head = ['Slice', 'Value', ...data.segments.map((s) => s.label)]; return [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...data.buckets.map((b) => `| ${[b.label, b.value, ...data.segments.map((s) => b.by?.[s.key] || 0)].join(' | ')} |`)].join('\n'); };
export const footerLines = (data) => [data.footers?.unestimated > 0 && `${data.footers.unestimated} unestimated`, data.footers?.stillInTriage > 0 && `${data.footers.stillInTriage} still in triage`].filter(Boolean);
