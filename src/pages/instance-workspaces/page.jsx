import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { stateTone } from '../../data/format.js';
import { PLANS } from '../../personas/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Instance', label: 'Workspaces', order: 10, feature: null, perm: 'instance.superadmin' };

export default function InstanceWorkspacesPage() {
  const t = useT();
  const { push } = useToast();
  const [rows, setRows] = usePersistentState('instance-workspaces.rows', SEEDS.instanceAdmin.workspaces);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [plan, setPlan] = useState('Pro');
  const create = () => { setRows([...rows, { id: `w${rows.length + 1}`, name, plan, state: 'trial', seats: 1, internal: false }]); setOpen(false); setName(''); push({ title: `${t.term('workspace')} created`, kind: 'success' }); };
  const flip = (id) => setRows(rows.map((r) => (r.id === id ? { ...r, state: r.state === 'suspended' ? 'active' : 'suspended' } : r)));
  return (
    <ListPage title={t.term('workspace', true)} subtitle={`${rows.length} on this instance`} actions={<Button variant="primary" icon="plus" onClick={() => setOpen(true)}>Create {t.term('workspace')}</Button>}>
      <SimpleTable label="Workspaces" rows={rows} columns={[{ id: 'name', header: 'Name', render: (r) => <>{r.name} {r.internal && <Chip tone="accent">internal</Chip>}</> }, { id: 'plan', header: 'Plan' }, { id: 'seats', header: 'Seats', align: 'end' },
        { id: 'state', header: 'State', render: (r) => <Chip tone={stateTone(r.state)}>{r.state}</Chip> },
        { id: 'act', header: '', render: (r) => <Button size="sm" variant={r.state === 'suspended' ? 'secondary' : 'danger'} onClick={() => flip(r.id)}>{r.state === 'suspended' ? 'Reactivate' : 'Suspend'}</Button> }]} />
      <Dialog open={open} onClose={() => setOpen(false)} title={`Create ${t.term('workspace')}`} footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" disabled={!name} onClick={create}>Create</Button></>}>
        <FormField label="Name" required><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField>
        <FormField label="Plan"><Select value={plan} onChange={setPlan} options={PLANS.map((p) => ({ id: p, label: p }))} /></FormField>
      </Dialog>
    </ListPage>
  );
}
