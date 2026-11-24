import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../templates/index.js';
import { DataTable } from '../ui-kit/DataTable/index.jsx';
import { EmptyState } from '../ui-kit/EmptyState/index.jsx';
import { FilterBuilder } from '../ui-kit/FilterBuilder/index.jsx';
import { Input } from '../ui-kit/Input/index.jsx';
import { Select } from '../ui-kit/Select/index.jsx';
import { Stack } from '../ui-kit/Stack/index.jsx';
import { Skeleton } from '../ui-kit/Skeleton/index.jsx';
import { PRIORITIES } from '../ui-kit/PriorityIcon/index.jsx';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { usePlanning } from '../store/planning.js';
import { getProjectStatuses } from '../store/structure.js';

import { sel } from '../store/selectors.js';
import { useNavigate } from '../router/index.jsx';
import { useT } from '../i18n/index.jsx';
import { useProjectRows, GROUP_BY } from './useProjectRows.js';
import { projectColumns } from './projectColumns.jsx';

/** Toolbar + table of projects (shared by /projects and /team/:team/projects). */
export function ProjectsView({ teamId, title, actions }) {
  const t = useT();
  const nav = useNavigate();
  const { can } = useCapabilities();
  const plan = usePlanning();
  const labels = useSelector(sel.labels.selectAll);
  const [groupBy, setGroupBy] = useState('status');
  const [filter, setFilter] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ id: 'targetDate', dir: 'asc' });
  const rows = useProjectRows({ plan, teamId, groupBy, filter, search, sort });
  const patch = (id, p) => plan.act.patch('projects', id, p);
  const columns = useMemo(() => projectColumns({ members: plan.members, teams: plan.teams, labels, edit: can('planning.edit'), patch, open: (id) => nav(`/project/${id}`), t, external: plan.external }), [plan.members, plan.teams, labels, can, plan.external, t, nav]); // eslint-disable-line react-hooks/exhaustive-deps
  const fields = [
    { id: 'status', label: t.term('status'), options: getProjectStatuses().map((s) => ({ id: s.id, label: s.name })) },
    { id: 'lead', label: 'Lead', options: plan.members.map((m) => ({ id: m.id, label: m.name })) },
    { id: 'health', label: 'Health', options: [['on_track', 'On track'], ['at_risk', 'At risk'], ['off_track', 'Off track']].map(([id, label]) => ({ id, label })) },
    { id: 'priority', label: t.term('priority'), options: PRIORITIES.map((p, i) => ({ id: String(i), label: p })) },
    { id: 'label', label: t.term('label'), options: labels.map((l) => ({ id: l.id, label: l.name })) },
  ];
  if (!plan.ready) return <Skeleton height={240} />;
  const toolbar = (
    <>
      <FilterBuilder fields={fields} value={filter} onChange={setFilter} addLabel="Filter" />
      <Stack grow />
      <Input aria-label={t('common.search')} placeholder={t('common.search')} value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: 180 }} />
      <Select aria-label="Group by" value={groupBy} onChange={setGroupBy} options={Object.keys(GROUP_BY).map((g) => ({ id: g, label: g === 'none' ? 'No grouping' : `Group: ${g}` }))} />
    </>
  );
  return (
    <ListPage title={title} subtitle={<span className="dq-tabular">{rows.filter((r) => !r.group).length}</span>} actions={actions} toolbar={toolbar}>
      <DataTable label={t.term('project', true)} columns={columns} rows={rows} sort={sort} onSort={setSort} rowHeight={40} onRowOpen={(r) => !r.group && nav(`/project/${r.id}`)}
        empty={<EmptyState icon="folder" title={`No ${t.term('project', true).toLowerCase()} match`} />} />
    </ListPage>
  );
}
