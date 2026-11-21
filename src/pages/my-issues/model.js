export const TABS = [
  { id: 'assigned', label: 'Assigned' }, { id: 'created', label: 'Created' }, { id: 'subscribed', label: 'Subscribed' },
  { id: 'activity', label: 'Activity' }, { id: 'mentioned', label: 'Mentioned me' }, { id: 'reported', label: 'Reported by me' },
];
export const GROUPS = [{ id: 'status', label: 'Status' }, { id: 'priority', label: 'Priority' }, { id: 'team', label: 'Team' }, { id: 'project', label: 'Project' }, { id: 'none', label: 'No grouping' }];
const PRIO = ['No priority', 'Urgent', 'High', 'Medium', 'Low'];
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Which issues belong to each tab for member `me` (mock heuristics over the seed). */
export function forTab(tab, { issues, me, comments, notifications }) {
  const open = (i) => i.statusCategory !== 'completed' && i.statusCategory !== 'canceled';
  const byId = Object.fromEntries(issues.map((i) => [i.id, i]));
  const ids = (list) => [...new Set(list)].map((id) => byId[id]).filter(Boolean);
  switch (tab) {
    case 'assigned': return issues.filter((i) => i.assigneeId === me && open(i));
    case 'created': return issues.filter((i) => i.creatorId === me);
    case 'subscribed': return issues.filter((i) => i.assigneeId === me || i.creatorId === me || hash(i.id + me) % 9 === 0);
    case 'activity': return ids(comments.filter((c) => c.authorId === me).map((c) => c.issueId)).concat(issues.filter((i) => i.assigneeId === me && !open(i)));
    case 'mentioned': return ids(notifications.filter((n) => n.type === 'mention').map((n) => n.issueId));
    default: return issues.filter((i) => i.creatorId === me && ['ty-bug', 'ty-incident', 'ty-request'].includes(i.typeId));
  }
}

/** Group + flatten to rows [{k:'g',key,title,count}|{k:'i',id}] honouring collapsed groups. */
export function groupRows(list, by, { collapsed, statuses, teams, projects }) {
  if (by === 'none') return list.map((i) => ({ k: 'i', id: i.id }));
  const keyOf = { status: (i) => statuses[i.statusId]?.name || 'None', priority: (i) => PRIO[i.priority], team: (i) => teams[i.teamId]?.name || 'None', project: (i) => projects[i.projectId]?.name || 'No project' }[by];
  const m = new Map();
  for (const i of list) { const k = keyOf(i); if (!m.has(k)) m.set(k, []); m.get(k).push(i); }
  const out = [];
  for (const [title, items] of m) { out.push({ k: 'g', key: title, title, count: items.length }); if (!collapsed.has(title)) items.forEach((i) => out.push({ k: 'i', id: i.id })); }
  return out;
}
