import { Stack } from '../ui-kit/Stack/index.jsx';
import { Chip } from '../ui-kit/Chip/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { ProgressBar } from '../ui-kit/ProgressBar/index.jsx';
import { StatusPicker, PriorityPicker, AssigneePicker } from '../ui-kit/IssueFields/index.jsx';
import { HealthChip, HealthPicker } from '../ui-kit/HealthChip/index.jsx';
import { DatePicker } from '../ui-kit/DatePicker/index.jsx';
import { StatusIcon } from '../ui-kit/StatusIcon/index.jsx';
import { PriorityIcon } from '../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../ui-kit/Avatar/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { getProjectStatuses, forPicker } from '../store/structure.js';

const bold = (r) => (r.group ? <b className="dq-tabular">{r.group} <span style={{ color: 'var(--dq-text-tertiary)' }}>{r.count}</span></b> : null);

/** Column set for the projects table; inline pickers when `edit`, static glyphs otherwise. `ctx` = {members, teams, labels, edit, patch, open, t}. */
export function projectColumns({ members, teams, labels, edit, patch, open, t, external }) {
  const cell = (render) => (r) => (r.group ? null : render(r));
  const PS = getProjectStatuses(true);
  const st = (r) => PS.find((s) => s.id === r.status) || PS[0];
  const cols = [
    { id: 'name', header: t.term('project'), width: 280, sortable: true, render: (r) => bold(r) || (
      <span style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
        <IconButton size="sm" icon="star" label={r.favorite ? 'Unfavorite' : 'Favorite'} active={r.favorite} onClick={() => patch(r.id, { favorite: !r.favorite })} />
        <Button variant="ghost" size="sm" onClick={() => open(r.id)}>{r.name}</Button>{r.sharedBy && <Chip tone="accent" icon="link">Shared by {r.sharedBy}</Chip>}</span>) },
    { id: 'status', header: t.term('status'), width: 130, sortable: true, render: cell((r) => (edit ? <StatusPicker statuses={forPicker(getProjectStatuses())} value={r.status} onChange={(v) => patch(r.id, { status: v })} /> : <Chip icon="dot"><StatusIcon category={forPicker([st(r)])[0].category} /> {st(r).name}</Chip>)) },
    { id: 'health', header: 'Health', width: 120, sortable: true, render: cell((r) => (edit ? <HealthPicker value={r.health} onChange={(v) => patch(r.id, { health: v })} /> : <HealthChip value={r.health} />)) },
    { id: 'leadId', header: 'Lead', width: 150, render: cell((r) => (edit ? <AssigneePicker members={members} value={r.leadId} onChange={(v) => patch(r.id, { leadId: v })} noneLabel="No lead" /> : <span><Avatar id={r.leadId} name={members.find((m) => m.id === r.leadId)?.name} size={16} /> {members.find((m) => m.id === r.leadId)?.name}</span>)) },
    { id: 'priority', header: t.term('priority'), width: 110, sortable: true, render: cell((r) => (edit ? <PriorityPicker value={r.priority} onChange={(v) => patch(r.id, { priority: v })} /> : <PriorityIcon level={r.priority} />)) },
    { id: 'pct', header: 'Progress', width: 150, sortable: true, render: cell((r) => <Stack grow><Stack dir="col" align="stretch" grow><ProgressBar value={r.pct} label={`${r.name} progress`} /></Stack><span className="dq-tabular">{r.pct}%</span></Stack>) },
    { id: 'targetDate', header: 'Target', width: 120, sortable: true, render: cell((r) => (edit ? <DatePicker value={r.targetDate} onChange={(v) => v && patch(r.id, { targetDate: v })} trigger={<Button variant="ghost" size="sm" icon="calendar">{r.targetDate}</Button>} /> : <span className="dq-tabular">{r.targetDate}</span>)) },
    { id: 'teamIds', header: t.term('team', true), width: 150, render: cell((r) => r.teamIds.map((x) => teams.find((tm) => tm.id === x)?.key).join(', ')) },
    { id: 'labelIds', header: t.term('label', true), width: 160, render: cell((r) => r.labelIds.slice(0, 2).map((l) => <Chip key={l} icon="tag">{labels.find((x) => x.id === l)?.name}</Chip>)) },
  ];
  return external ? cols.filter((c) => !['health', 'priority', 'leadId', 'labelIds'].includes(c.id)) : cols;
}
