import { useMemo, useState } from 'react';
import { Board } from '../../ui-kit/Board/index.jsx';
import { IssueCard } from '../../ui-kit/IssueCard/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { CapacityBar } from '../../ui-kit/CapacityBar/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { loadByMember, isOpen } from '../../planning/cycleStats.js';

/** Two panes: team backlog (filterable) and the next cycle. Drag a card (or Alt+Arrow) to assign; capacity per member warns when over. */
export function CyclePlanning({ next, issues, team, members, refs, edit, onAssign }) {
  const [q, setQ] = useState('');
  const open = useMemo(() => issues.filter((i) => i.teamId === team.id && isOpen(i)), [issues, team.id]);
  const backlog = open.filter((i) => !i.cycleId && `${i.key} ${i.title}`.toLowerCase().includes(q.toLowerCase())).slice(0, 80);
  const planned = open.filter((i) => i.cycleId === next?.id);
  const load = loadByMember(planned);
  if (!next) return <EmptyState icon="cycle" title="No upcoming cycle" description="Create or auto-create the next cycle in team settings." />;
  const columns = [
    { id: 'backlog', label: 'Backlog', title: 'Team backlog', items: backlog },
    { id: 'next', label: next.name, title: `${next.name} (next)`, items: planned },
  ];
  const over = members.filter((m) => (load[m.id] || 0) > (next.capacity[m.id] || 0));
  return (
    <Stack dir="col" gap="5" align="stretch">
      {over.length > 0 && <Banner tone="warning" title="Over capacity">{over.map((m) => m.name).join(', ')} {over.length > 1 ? 'are' : 'is'} planned above capacity.</Banner>}
      <SectionCard title="Capacity per member" description="Points planned for the next cycle">
        <Stack dir="col" gap="3" align="stretch">{members.filter((m) => next.capacity[m.id]).map((m) => <Stack key={m.id} gap="4"><Avatar id={m.id} name={m.name} size={18} /><span>{m.name}</span><Stack grow><CapacityBar label={m.name} committed={load[m.id] || 0} capacity={next.capacity[m.id]} /></Stack></Stack>)}</Stack>
      </SectionCard>
      <Input aria-label="Filter backlog" placeholder="Filter backlog…" value={q} onChange={(e) => setQ(e.target.value)} />
      <Board label="Cycle planning" columns={columns} onMove={(id, to) => edit && onAssign(id, to === 'next' ? next.id : null)}
        renderCard={(it) => <IssueCard issue={{ ...it, labels: [] }} priority={<PriorityIcon level={it.priority} />} assignee={it.assigneeId ? <Avatar id={it.assigneeId} name={refs.allMembers.find((m) => m.id === it.assigneeId)?.name} /> : null} />} />
    </Stack>
  );
}
