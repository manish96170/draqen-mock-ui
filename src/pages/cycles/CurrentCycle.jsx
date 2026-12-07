import { useMemo } from 'react';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { ProgressRing } from '../../ui-kit/ProgressRing/index.jsx';
import { CapacityBar } from '../../ui-kit/CapacityBar/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { daysLeft } from '../../planning/cycleStats.js';
import { FacetedIssues } from '../../facets/FacetedIssues.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';

export function CurrentCycle({ cycle, undoable, list, stats, refs, onComplete, onUndo }) {
  const t = useT();
  const nav = useNavigate();
  const columns = useMemo(() => [
    { id: 'key', header: 'Key', width: 90, sortable: true },
    { id: 'title', header: 'Title', width: 380 },
    { id: 'statusId', header: t.term('status'), width: 130, render: (r) => { const s = refs.allStatuses.find((x) => x.id === r.statusId); return <span><StatusIcon category={s?.category} color={s?.color} /> {s?.name}</span>; } },
    { id: 'priority', header: t.term('priority'), width: 90, render: (r) => <PriorityIcon level={r.priority} /> },
    { id: 'estimate', header: 'Estimate', width: 90, render: (r) => r.estimate ?? '—' },
    { id: 'assigneeId', header: 'Assignee', width: 150, render: (r) => r.assigneeId && <Avatar id={r.assigneeId} name={refs.allMembers.find((m) => m.id === r.assigneeId)?.name} size={18} /> },
  ], [refs.allStatuses, refs.allMembers, t]);
  const undoBanner = undoable && <Banner tone="info" title={`${undoable.name} completed`} action={<PermissionGate perm="planning.edit"><Button size="sm" icon="undo" onClick={onUndo}>Undo (24 h)</Button></PermissionGate>}>Unfinished work was rolled over as chosen.</Banner>;
  if (!cycle) return <Stack dir="col" gap="5" align="stretch">{undoBanner}<EmptyState icon="cycle" title={`No current ${t.term('cycle').toLowerCase()}`} description="Upcoming cycles start automatically." /></Stack>;
  return (
    <Stack dir="col" gap="5" align="stretch">
      {undoBanner}
      <Stack gap="6" wrap>
        <ProgressRing value={stats.pct} size={72} label={`${cycle.name} progress`} />
        <Stack dir="col" gap="2" align="start"><b>{cycle.name}</b><span>{cycle.startsAt} → {cycle.endsAt}</span><Chip icon="clock">{daysLeft(cycle)} days left</Chip></Stack>
        <StatTile label="Done" value={`${stats.done}/${stats.total}`} hint={`${stats.donePoints}/${stats.points} pts`} />
        <StatTile label="Scope change" value={`+${cycle.added} / −${cycle.removed}`} hint="after start" tone={cycle.added > 5 ? 'warning' : 'neutral'} />
        <Stack dir="col" gap="2" align="stretch" grow><span>Capacity vs estimate</span><CapacityBar label="Team capacity" committed={stats.points} capacity={stats.capacity} /></Stack>
        <PermissionGate perm="planning.edit"><Button variant="primary" icon="check" onClick={onComplete}>Complete {t.term('cycle').toLowerCase()}</Button></PermissionGate>
      </Stack>
      <FacetedIssues issues={list}>{(f) => <Stack dir="col" align="stretch" height="440px"><DataTable label={t.term('issue', true)} columns={columns} rows={f.apply(list)} onRowOpen={(r) => nav(`/issue/${r.key}`)} empty={<EmptyState icon="list" title="Nothing in this cycle" />} /></Stack>}</FacetedIssues>
    </Stack>
  );
}
