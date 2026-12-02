import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { PriorityIcon, PRIORITIES } from '../../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { filterItems } from '../../ui-kit/ActionMenu/index.jsx';
import { parseDue, duePresets, parseIsoDate } from '../dateparse.js';
import { common, statusesOf, nextCycle, isMe } from '../ctx.js';
import { configOf, estimateRows, estimateLabel, typedEstimate, parseEstimate } from '../teamConfig.js';
import { suggestLabels } from '../relations.js';

const CAT = { triage: 'Triage', backlog: 'Backlog', unstarted: 'Todo', started: 'In progress', completed: 'Done', canceled: 'Canceled' };
const ORDER = ['backlog', 'unstarted', 'started', 'completed', 'canceled'];

export function statusSpec(c, h) {
  const cur = common(c.issues, (i) => i.statusId);
  const list = statusesOf(c);
  const tri = c.issues.some((i) => i.statusCategory === 'triage');
  let n = 0;
  const row = (s, key) => ({ id: s.id, label: s.name, lead: <StatusIcon category={s.category} color={s.color} />, key, checked: cur === s.id, announce: `Status set to ${s.name}`,
    disabled: s.category === 'completed' && !c.can('issue.resolve'), reason: 'Needs the issue.resolve permission', onSelect: () => h.set({ statusId: s.id, statusCategory: s.category }) });
  const items = [];
  if (tri) list.filter((s) => s.category === 'triage').forEach((s) => items.push(row(s, '0')));
  ORDER.forEach((cat) => { const rows = list.filter((s) => s.category === cat); if (rows.length) items.push({ heading: CAT[cat] }, ...rows.map((s) => row(s, ++n <= 9 ? String(n) : undefined))); });
  return { placeholder: 'Change status...', numberKeys: true, items };
}
export function prioritySpec(c, h) {
  const cur = common(c.issues, (i) => i.priority);
  return { placeholder: 'Change priority to...', numberKeys: true, items: PRIORITIES.map((p, i) => ({ id: `p${i}`, label: p, key: String(i), lead: <PriorityIcon level={i} />, checked: cur === i, announce: `Priority set to ${p}`, onSelect: () => h.set({ priority: i }) })) };
}
export function assigneeSpec(c, h) {
  const cur = common(c.issues, (i) => i.assigneeId || null);
  const pool = c.team ? c.data.members.filter((m) => m.teamIds.includes(c.team.id)) : c.data.members.filter((m) => c.teamIds.every((t) => m.teamIds.includes(t)));
  const me = pool.find((m) => isMe(c, m.id));
  const who = (m, key) => ({ id: m.id, label: m.name, key, lead: <Avatar id={m.id} name={m.name} size={16} />, checked: cur === m.id, announce: `Assigned to ${m.name}`, onSelect: () => h.set({ assigneeId: m.id }) });
  return { placeholder: 'Assign to...', numberKeys: true, items: [
    { id: 'none', label: 'No assignee', key: '0', lead: <Avatar size={16} />, checked: cur === null, announce: 'Assignee removed', onSelect: () => h.set({ assigneeId: null }) },
    ...(me ? [who({ ...me, name: `${me.name} (me)` }, '1')] : []), ...pool.filter((m) => m !== me).sort((a, b) => a.name.localeCompare(b.name)).map((m) => who(m)),
  ] };
}
/** Date submenu shared by Due date and Start date: parser filter, presets, Custom... */
export function dateSpec(c, h, field = 'dueDate') {
  const { now, locale, weekStart } = c.opts;
  const cur = common(c.issues, (i) => i[field] || null);
  const set = (date, label) => ({ id: `d-${date}`, label, hint: date, announce: `${field === 'dueDate' ? 'Due date' : 'Start date'} set to ${date}`, onSelect: () => h.set({ [field]: date }) });
  const nc = field === 'dueDate' ? nextCycle(c) : null;
  return { placeholder: field === 'dueDate' ? 'Set due date...' : 'Set start date...', hint: 'Try: 24h, 7 days, Feb 9', filter: 'always',
    items: (q) => {
      if (q.trim()) { const p = parseDue(q, { now, locale, weekStart }); return p ? [set(p.date, p.label)] : []; }
      return [...(cur ? [{ id: 'remove', label: field === 'dueDate' ? 'Remove due date' : 'Remove start date', announce: 'Date removed', onSelect: () => h.set({ [field]: null }) }] : []),
        { id: 'custom', label: 'Custom...', onSelect: () => h.dialog('date', { field }) },
        ...duePresets(now, { weekStart, nextCycleEnd: nc ? parseIsoDate(nc.endsAt) : null }).map((p) => ({ ...set(p.date, p.label), hint: p.hint }))];
    } };
}
export function labelsSpec(c, h) {
  const state = (l) => { const k = c.issues.filter((i) => (i.labelIds || []).includes(l.id)).length; return k === 0 ? false : k === c.n ? true : 'mixed'; };
  const row = (l) => ({ id: l.id, label: l.name, swatch: l.color, box: true, checked: state(l), keepOpen: true, announce: `${l.name} ${state(l) === true ? 'removed' : 'added'}`, onSelect: () => h.toggleLabel(l.id, state(l) !== true) });
  const all = c.data.labels;
  const mayCreate = c.can('planning.edit');
  return { placeholder: 'Change or add labels...', filter: 'always', items: (q) => {
    const applied = all.filter((l) => state(l)).map(row);
    const sug = c.one && !q ? suggestLabels(c.one, c.data.issues, all).map(row) : [];
    const rest = all.filter((l) => !state(l) && !sug.some((s) => s.id === l.id)).map(row);
    const text = q.trim();
    const exact = all.some((l) => l.name.toLowerCase() === text.toLowerCase());
    const rows = text ? filterItems([...applied, ...sug, ...rest], text) : [...applied, ...(sug.length ? [{ heading: 'Suggestions' }, ...sug] : []), { heading: 'Team labels' }, ...rest];
    return mayCreate && text && !exact ? [...rows, { id: 'create', label: `Create new label: "${text}"`, icon: 'plus', keepOpen: true, onSelect: () => h.createLabel(text) }] : rows;
  } };
}
export function projectSpec(c, h) {
  const cur = common(c.issues, (i) => i.projectId || null);
  const list = c.data.projects.filter((p) => c.teamIds.every((t) => (p.teamIds || []).includes(t)));
  return { placeholder: 'Add to project...', numberKeys: true, items: [
    { id: 'none', label: 'No project', key: '0', checked: cur === null, announce: 'Project removed', onSelect: () => h.set({ projectId: null }) },
    ...list.map((p, i) => ({ id: p.id, label: p.name, icon: 'folder', key: i < 9 ? String(i + 1) : undefined, checked: cur === p.id, announce: `Added to ${p.name}`, onSelect: () => h.set({ projectId: p.id }) })),
  ] };
}
export function estimateSpec(c, h) {
  const { scale } = configOf(c.team);
  const cur = common(c.issues, (i) => i.estimate ?? null);
  const rows = [{ value: null, label: 'No estimate', key: '0' }, ...estimateRows(scale)];
  const typed = typedEstimate(scale);
  const row = (r) => ({ id: `e${r.value}`, label: r.label, key: typed ? undefined : r.key, checked: cur === r.value, announce: r.value == null ? 'Estimate removed' : `Estimate set to ${r.label}`, onSelect: () => h.set({ estimate: r.value }) });
  return { placeholder: 'Set estimate...', hint: typed ? 'Try: 3, 0.5' : undefined, numberKeys: !typed, filter: 'always', items: (q) => {
    const n = parseEstimate(scale, q);
    return n != null ? [{ id: 'typed', label: `Set to ${estimateLabel(scale, n)}`, onSelect: () => h.set({ estimate: n }) }] : filterItems(rows.map(row), q);
  } };
}
export function cycleSpec(c, h) {
  const cur = common(c.issues, (i) => i.cycleId || null);
  const range = (x) => `${x.startsAt.slice(5)} - ${x.endsAt.slice(5)}`;
  const st = (x) => ({ past: 'Previous', current: 'Current', upcoming: 'Upcoming' }[x.state] || 'Previous');
  return { placeholder: 'Move to cycle...', numberKeys: true, filter: 'always', items: () => {
    const list = c.data.cycles.toSorted((a, b) => b.startsAt.localeCompare(a.startsAt));
    const past = list.filter((x) => st(x) === 'Previous');
    const shown = [...list.filter((x) => st(x) === 'Current'), ...list.filter((x) => st(x) === 'Upcoming').reverse(), ...(c.opts.moreCycles ? past : past.slice(0, 3))];
    return [{ id: 'none', label: 'No cycle', key: '0', checked: cur === null, announce: 'Cycle removed', onSelect: () => h.set({ cycleId: null }) },
      ...shown.map((x, i) => ({ id: x.id, label: x.name, hint: `${st(x)} ${range(x)}`, icon: 'cycle', key: i < 9 ? String(i + 1) : undefined, checked: cur === x.id, announce: `Moved to ${x.name}`, onSelect: () => h.set({ cycleId: x.id }) })),
      ...(!c.opts.moreCycles && past.length > 3 ? [{ id: 'more', label: 'More...', keepOpen: true, onSelect: () => h.more('cycles') }] : [])];
  } };
}
