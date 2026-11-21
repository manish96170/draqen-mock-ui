import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { GROUPS, ROLE_COLS } from '../../data/seeds/access.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'access', label: 'Groups', order: 20, perm: 'admin.access' };

export default function AdminGroupsPage() {
  const t = useT();
  const [rows, setRows] = usePersistentState('admin-groups.rows', GROUPS);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Developer');
  const add = () => { setRows((r) => [...r, { id: `gr${r.length + 1}`, name, members: 0, roles: [role], source: 'manual' }]); setOpen(false); setName(''); };
  return (
    <ListPage title={t('admin.groups.title')} subtitle={`${rows.length}`} actions={<Button variant="primary" icon="plus" onClick={() => setOpen(true)}>New group</Button>}
      banner={<Banner tone="info">Groups hold roles; members inherit them. SCIM-synced groups are read-only here.</Banner>}>
      <Stack dir="col" align="stretch" height="min(480px, 60vh)">
        <DataTable label="Groups" rows={rows} rowHeight={40} columns={[
          { id: 'name', header: 'Group', width: 240 }, { id: 'members', header: 'Members', width: 100 },
          { id: 'roles', header: 'Roles', width: 220, render: (g) => g.roles.map((r) => <Chip key={r}>{r}</Chip>) },
          { id: 'source', header: 'Source', width: 120, render: (g) => <Chip tone={g.source === 'scim' ? 'accent' : 'neutral'}>{g.source}</Chip> }]} />
      </Stack>
      <Dialog open={open} onClose={() => setOpen(false)} title="New group" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" disabled={!name} onClick={add}>Create</Button></>}>
        <Stack dir="col" align="stretch" gap="5">
          <FormField label="Name" required><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField>
          <FormField label="Role held by the group"><Select value={role} onChange={setRole} options={ROLE_COLS.filter((r) => r.type === 'internal').map((r) => ({ id: r.label, label: r.label }))} /></FormField>
        </Stack>
      </Dialog>
    </ListPage>
  );
}
