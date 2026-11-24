import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { sel } from '../../store/selectors.js';
import { entities } from '../../store/index.js';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useNavigate } from '../../router/index.jsx';
import { CreateTeamDialog } from './CreateTeamDialog.jsx';
import { useT } from '../../i18n/index.jsx';
import { TeamSettings } from './TeamSettings.jsx';

export const settings = { group: 'teams', label: 'Teams', order: 10, perm: 'admin.settings' };

export default function AdminTeamsPage({ query = {} }) {
  const t = useT();
  const teams = useSelector(sel.teams.selectAll);
  const members = useSelector(sel.members.selectAll);
  const dispatch = useDispatch();
  const toast = useToast();
  const nav = useNavigate();
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState(() => teams.find((x) => x.key === query.team) || null);
  useEffect(() => { setOpen(teams.find((x) => x.key === query.team) || null); }, [query.team, teams]);
  if (open) return <TeamSettings team={open} crumbs={<Breadcrumbs items={[{ id: 'all', label: t.term('team', true), onClick: () => setOpen(null) }, { id: open.id, label: open.name }]} />} />;
  const rows = teams.map((x) => ({ ...x, count: members.filter((m) => m.teamIds?.includes(x.id)).length, priv: x.key === 'OPS' }));
  return (
    <ListPage title={t.term('team', true)} actions={<Button variant="primary" icon="plus" onClick={() => setCreating(true)}>New {t.term('team').toLowerCase()}</Button>}>
      <CreateTeamDialog open={creating} onClose={() => setCreating(false)} onCreate={(team) => { dispatch(entities.teams.slice.actions.upsertOne({ workflowId: team.blueprint === 'support' ? 'wf-support' : team.blueprint === 'blank' ? 'wf-simple' : 'wf-software', ...team })); setCreating(false); toast.push({ title: `Team ${team.key} created`, kind: 'success' }); nav(`/admin/teams?team=${team.key}`); }} />
      <DataTable autoHeight label="Teams" rows={rows} rowHeight={44} onRowOpen={setOpen} columns={[
        { id: 'key', header: 'Key', width: 90 },
        { id: 'name', header: 'Name', width: 240, render: (r) => <Button variant="ghost" onClick={() => setOpen(r)}>{r.name}</Button> },
        { id: 'count', header: 'Members', width: 100 },
        { id: 'priv', header: 'Visibility', width: 120, render: (r) => (r.priv ? <Chip icon="lock">Private</Chip> : <Chip>Public</Chip>) },
      ]} />
    </ListPage>
  );
}
