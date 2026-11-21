import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useT } from '../../i18n/index.jsx';

export const STATE = { planned: ['neutral', 'clock'], in_progress: ['accent', 'cycle'], released: ['success', 'check'], archived: ['neutral', 'folder'] };

/** Releases (versions) per team/project with state, date and progress by issues. */
export function ReleaseList({ rows, onOpen }) {
  const t = useT();
  const columns = [
    { id: 'name', header: t.term('version'), width: 180, sortable: true, render: (r) => <b>{r.name}</b> },
    { id: 'project', header: t.term('project'), width: 200 },
    { id: 'state', header: t.term('status'), width: 130, render: (r) => <Chip tone={STATE[r.state][0]} icon={STATE[r.state][1]}>{r.state.replace('_', ' ')}</Chip> },
    { id: 'date', header: 'Date', width: 120, sortable: true },
    { id: 'pct', header: 'Progress', width: 200, render: (r) => <Stack grow><Stack dir="col" align="stretch" grow><ProgressBar value={r.pct} label={`${r.name} progress`} tone={r.pct === 100 ? 'success' : 'accent'} /></Stack><span className="dq-tabular">{r.pct}%</span></Stack> },
    { id: 'count', header: t.term('issue', true), width: 90, render: (r) => `${r.done}/${r.total}` },
  ];
  return <DataTable label={t.term('version', true)} columns={columns} rows={rows} rowHeight={40} onRowOpen={(r) => onOpen(r.id)} empty={<EmptyState icon="tag" title="No releases" />} />;
}
