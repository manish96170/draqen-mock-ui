import { useState } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { GRANTS } from '../../data/seeds/access.js';
import { GrantDialog } from './GrantDialog.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

/** Organisation sharing: Shared by us / Shared with us, grant dialog, revoke with Undo. */
export function Sharing() {
  const toast = useToast();
  const [rows, setRows] = usePersistentState('admin-customers.rows', GRANTS);
  const [dir, setDir] = useState('by');
  const [open, setOpen] = useState(false);
  const shown = rows.filter((g) => g.direction === dir);
  const revoke = (g) => { setRows((l) => l.filter((x) => x.id !== g.id)); toast.push({ title: `Revoked ${g.scope} for ${g.company}`, undo: () => setRows((l) => [...l, g]), duration: 10000 }); };
  return (
    <Stack dir="col" align="stretch" gap="5">
      <Stack justify="between"><Tabs label="Sharing direction" value={dir} onChange={setDir} tabs={[{ id: 'by', label: 'Shared by us' }, { id: 'with', label: 'Shared with us' }]} />
        <Button variant="primary" icon="plus" onClick={() => setOpen(true)}>Share with company</Button></Stack>
      <Stack dir="col" align="stretch" height="260px">
        <DataTable label="Organisation grants" rows={shown} rowHeight={40} empty={<EmptyState icon="link" title="Nothing shared yet" />} columns={[
          { id: 'scope', header: 'Scope', width: 220 }, { id: 'company', header: 'Company', width: 180 },
          { id: 'level', header: 'Level', width: 100, render: (g) => <Chip tone={g.level === 'Comment' ? 'accent' : 'neutral'}>{g.level}</Chip> },
          { id: 'expires', header: 'Expires', width: 120 }, { id: 'by', header: 'Granted by', width: 160 },
          { id: 'act', header: '', width: 100, render: (g) => dir === 'by' && <Button size="sm" variant="danger" onClick={() => revoke(g)}>Revoke</Button> }]} />
      </Stack>
      <GrantDialog open={open} onClose={() => setOpen(false)} onGrant={(g) => { setRows((l) => [...l, { id: `g${l.length + 9}`, direction: 'by', by: 'You', ...g }]); toast.push({ title: 'Access granted' }); }} />
    </Stack>
  );
}
