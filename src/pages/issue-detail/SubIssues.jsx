import { useSelector } from 'react-redux';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useNavigate } from '../../router/index.jsx';
import { sel } from '../../store/selectors.js';

export function SubIssues({ parentId, statuses }) {
  const nav = useNavigate();
  const all = useSelector(sel.issues.selectAll);
  const rows = all.filter((i) => i.parentId === parentId);
  if (!rows.length) return <EmptyState icon="list" title="No sub-issues" />;
  const st = (id) => statuses.find((s) => s.id === id);
  return (
    <div style={{ height: Math.min(320, rows.length * 32 + 40) }}>
      <DataTable label="Sub-issues" rows={rows} onRowOpen={(r) => nav(`/issue/${r.key}`)}
        columns={[
          { id: 'priority', header: '', width: 40, render: (r) => <PriorityIcon level={r.priority} /> },
          { id: 'key', header: 'Key', width: 90 },
          { id: 'statusId', header: 'Status', width: 140, render: (r) => <span style={{ display: 'inline-flex', gap: 6 }}><StatusIcon category={r.statusCategory} />{st(r.statusId)?.name}</span> },
          { id: 'title', header: 'Title', width: 420 },
        ]} />
    </div>
  );
}
