import { useState } from 'react';
import { SettingsPage } from '../../templates/index.js';
import { StateFlow } from '../../ui-kit/StateFlow/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { stateTone } from '../../data/format.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Instance', label: 'Licences and trials', order: 20, feature: null, perm: 'instance.superadmin' };
const STATES = [{ id: 'trial', label: 'Trial', detail: '30 days' }, { id: 'grace', label: 'Grace', detail: '30 days, banner to admins' }, { id: 'banned', label: 'Banned', detail: 'read-only exceptions only' }];

export default function InstanceLicencesPage() {
  const [rows, setRows] = usePersistentState('instance-licences.rows', SEEDS.instanceAdmin.licences);
  const [pick, setPick] = useState(rows[1].id);
  const [scope, setScope] = useState('');
  const cur = rows.find((r) => r.id === pick);
  const patch = (p) => setRows(rows.map((r) => (r.id === pick ? { ...r, ...p } : r)));
  return (
    <SettingsPage title="Licences and trials" description="Trial (30 days) then grace (30 days) then ban. Exceptions keep chosen scopes readable."
      sections={[
        { id: 'machine', title: `State machine: ${cur.workspace}`, content: <StateFlow label="Licence states" states={STATES} current={cur.phase} /> },
        { id: 'list', title: 'Workspaces', content: <SimpleTable label="Licences" rows={rows} selectedId={pick} onRowClick={(r) => setPick(r.id)} columns={[{ id: 'workspace', header: 'Workspace' }, { id: 'day', header: 'Day', align: 'end' },
          { id: 'phase', header: 'Phase', render: (r) => <Chip tone={stateTone(r.phase)}>{r.phase}</Chip> }, { id: 'readonly', header: 'Read-only exceptions', render: (r) => r.readonly.join(', ') || '—' }] } /> },
        { id: 'exceptions', title: 'Read-only exceptions and re-enable', description: 'Scope as workspace, team:<name> or project:<name>.', content: (
          <Stack gap="3" wrap>
            <Input aria-label="Exception scope" placeholder="team:Support" value={scope} onChange={(e) => setScope(e.target.value)} />
            <Button disabled={!scope} onClick={() => { patch({ readonly: [...cur.readonly, scope] }); setScope(''); }}>Add exception</Button>
            {cur.readonly.map((x) => <Chip key={x} onRemove={() => patch({ readonly: cur.readonly.filter((y) => y !== x) })} removeLabel={`Remove ${x}`}>{x}</Chip>)}
            <Button variant="primary" disabled={cur.phase === 'trial'} onClick={() => patch({ phase: 'trial', day: 0, readonly: [] })}>Re-enable (restart trial)</Button>
          </Stack>) },
      ]} />
  );
}
