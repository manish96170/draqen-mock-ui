import { useMemo } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useRefs } from '../../store/useRefs.js';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';

/** Issues of the project grouped by milestone is deferred; this is the scoped issue table. */
export function ProjectIssues({ issues }) {
  const t = useT();
  const nav = useNavigate();
  const refs = useRefs();
  const columns = useMemo(() => [
    { id: 'key', header: 'Key', width: 90, sortable: true },
    { id: 'title', header: 'Title', width: 360 },
    { id: 'statusId', header: t.term('status'), width: 130, render: (r) => { const s = refs.allStatuses.find((x) => x.id === r.statusId); return <span><StatusIcon category={s?.category} color={s?.color} /> {s?.name}</span>; } },
    { id: 'priority', header: t.term('priority'), width: 90, render: (r) => <PriorityIcon level={r.priority} /> },
    { id: 'assigneeId', header: 'Assignee', width: 150, render: (r) => r.assigneeId && <span><Avatar id={r.assigneeId} name={refs.allMembers.find((m) => m.id === r.assigneeId)?.name} size={16} /> {refs.allMembers.find((m) => m.id === r.assigneeId)?.name}</span> },
  ], [refs.allStatuses, refs.allMembers, t]);
  return <Stack dir="col" align="stretch" height="420px"><DataTable label={t.term('issue', true)} columns={columns} rows={issues} onRowOpen={(r) => nav(`/issue/${r.key}`)} empty={<EmptyState icon="list" title={`No ${t.term('issue', true).toLowerCase()} in this project`} />} /></Stack>;
}
