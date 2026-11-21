import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { ago } from '../../store/timeAgo.js';
import { NOW, DAY } from '../../data/prng.js';

const PRIO = ['No priority', 'Urgent', 'High', 'Medium', 'Low'];
const issueRow = (i, open, statuses, meta) => <MiniRow key={i.id} kicker={i.key} title={i.title} leading={<StatusIcon category={statuses[i.statusId]?.category} color={statuses[i.statusId]?.color} />} meta={meta} onClick={() => open(i)} />;

export function renderWidget(id, { mine, statuses, tickets, open, views, nav }) {
  const none = <EmptyState icon="check" title="Nothing here" />;
  if (id === 'priority') {
    const max = Math.max(1, ...[1, 2, 3, 4, 0].map((p) => mine.filter((i) => i.priority === p).length));
    return <div>{[1, 2, 3, 4, 0].map((p) => { const n = mine.filter((i) => i.priority === p).length; return <MiniRow key={p} leading={<PriorityIcon level={p} />} title={<><span>{PRIO[p]}</span><ProgressBar value={(n / max) * 100} label={PRIO[p]} /></>} meta={n} />; })}</div>;
  }
  if (id === 'due') {
    const l = mine.filter((i) => i.dueDate && Date.parse(i.dueDate) < NOW + 14 * DAY).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 6);
    return l.length ? l.map((i) => issueRow(i, open, statuses, i.dueDate.slice(5))) : none;
  }
  if (id === 'sla') {
    const l = tickets.filter((t) => t.sla.state !== 'ok').slice(0, 6);
    return <EntitlementLock feature="sla">{l.length ? l.map((t) => <MiniRow key={t.id} kicker={t.key} title={t.subject} leading={<Icon name="clock" size={14} />} trailing={<Chip tone={t.sla.state === 'breached' ? 'danger' : 'warning'}>{t.sla.state}</Chip>} onClick={() => t.issueId && nav(`/issue/${t.issueId}`)} />) : none}</EntitlementLock>;
  }
  if (id === 'recent' || id === 'visited') {
    const l = (id === 'recent' ? mine : mine.toReversed()).slice(0, id === 'recent' ? 8 : 5);
    return l.length ? l.map((i) => issueRow(i, open, statuses, ago(i.updatedAt))) : none;
  }
  return views.map((v) => <MiniRow key={v.id} leading={<Icon name={v.icon} size={14} />} title={v.title} onClick={() => nav(v.to)} />);
}
