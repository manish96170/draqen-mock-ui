import { DashboardPage } from '../../templates/index.js';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { stateTone } from '../../data/format.js';

export const settings = { group: 'Instance', label: 'Health and usage', order: 80, feature: null, perm: 'instance.superadmin' };

export default function InstanceHealthPage() {
  const d = SEEDS.instanceAdmin;
  return (
    <DashboardPage title="Instance health" widgets={[
      { id: 'kpi', title: 'Now', span: 3, node: <Stack wrap>{d.health.map(([l, v, s]) => <StatTile key={l} label={l} value={v} hint={s} tone={s === 'healthy' ? 'success' : 'warning'} />)}</Stack> },
      { id: 'usage', title: 'Usage by workspace', span: 3, node: <SimpleTable label="Usage" rows={d.workspaces} columns={[{ id: 'name', header: 'Workspace' }, { id: 'plan', header: 'Plan' }, { id: 'seats', header: 'Seats', align: 'end' }, { id: 'state', header: 'State', render: (r) => <Chip tone={stateTone(r.state)}>{r.state}</Chip> }]} /> },
    ]} />
  );
}
