import { ListPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { stateTone } from '../../data/format.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Instance', label: 'Abuse flags', order: 40, feature: null, perm: 'instance.superadmin' };

export default function InstanceAbusePage() {
  const [rows, setRows] = usePersistentState('instance-abuse.rows', SEEDS.instanceAdmin.abuse);
  const set = (id, state) => setRows(rows.map((r) => (r.id === id ? { ...r, state } : r)));
  return (
    <ListPage title="Abuse flags" subtitle="Trial look-alike matches to review">
      <SimpleTable label="Look-alike review queue" rows={rows} empty="Queue is empty" columns={[{ id: 'candidate', header: 'New trial' }, { id: 'matched', header: 'Looks like' }, { id: 'score', header: 'Score', align: 'end' }, { id: 'signals', header: 'Signals' },
        { id: 'state', header: 'State', render: (r) => <Chip tone={stateTone(r.state)}>{r.state}</Chip> },
        { id: 'act', header: '', render: (r) => <Stack gap="2"><Button size="sm" variant="danger" disabled={r.state !== 'open'} onClick={() => set(r.id, 'banned')}>Confirm abuse</Button><Button size="sm" disabled={r.state !== 'open'} onClick={() => set(r.id, 'cleared')}>Clear</Button></Stack> }]} />
    </ListPage>
  );
}
