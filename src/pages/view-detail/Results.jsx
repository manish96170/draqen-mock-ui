import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useIssueQuery } from '../../store/useIssueQuery.js';
import { ResultsBoard } from './ResultsBoard.jsx';
import { useNavigate } from '../../router/index.jsx';

/** Live results of a view's filter + display (worker query). */
export function Results({ filter, display, names, multiTeam }) {
  if (display.layout === 'board') return <ResultsBoard filter={filter} display={display} multiTeam={multiTeam} />;
  return <ResultsTable filter={filter} display={display} names={names} />;
}

function ResultsTable({ filter, display, names }) {
  const nav = useNavigate();
  const ent = useSelector((s) => s.issues.entities);
  const query = useMemo(() => ({ filter: filter.length ? { op: 'and', children: filter } : null, groupBy: display.groupBy === 'none' ? undefined : display.groupBy,
    sort: { field: display.sort, dir: 'desc' }, hideSubIssues: !display.showSub }), [filter, display]);
  const { rows } = useIssueQuery(query);
  const issues = useMemo(() => rows.filter((r) => r.k === 'i').map((r) => ent[r.id]).filter(Boolean), [rows, ent]);
  const all = { key: { id: 'key', header: 'Key', width: 90, render: (i) => i.key }, title: { id: 'title', header: 'Title', width: 360, render: (i) => i.title },
    status: { id: 'status', header: 'Status', width: 140, render: (i) => <Chip dot={`var(--dq-status-${i.statusCategory})`}>{names.status[i.statusId]}</Chip> },
    assignee: { id: 'assignee', header: 'Assignee', width: 150, render: (i) => names.assignee[i.assigneeId] || '—' }, priority: { id: 'priority', header: 'Priority', width: 100, render: (i) => names.priority[i.priority] } };
  return <div style={{ height: 'min(60vh, 520px)' }}><DataTable label="View results" columns={display.columns.map((c) => all[c]).filter(Boolean)} rows={issues} onRowOpen={(i) => nav(`/issue/${i.key}`)}
    empty={<EmptyState icon="filter" title="No matches" description="Adjust the filter." />} /></div>;
}
