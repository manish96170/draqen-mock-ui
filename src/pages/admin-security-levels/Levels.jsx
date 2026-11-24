import { useState } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SecurityLevelChip } from '../../ui-kit/SecurityLevelChip/index.jsx';

/** Levels list + create dialog; row click selects the level for the other tabs. */
export function Levels({ levels, setLevels, selected, onSelect }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const add = () => { setLevels((l) => [...l, { id: `sl${l.length + 1}`, key: name.toLowerCase().replace(/\W+/g, '-'), name, color: '#5E6AD2', owner: 'Ada Lovelace', active: true, issues: 0 }]); setOpen(false); setName(''); };
  return (
    <Stack dir="col" align="stretch" gap="5">
      <Stack justify="end"><Button variant="primary" icon="plus" onClick={() => setOpen(true)}>New level</Button></Stack>
      <Stack dir="col" align="stretch" height="280px">
        <DataTable label="Issue security levels" rows={levels} rowHeight={40} onRowOpen={(l) => onSelect(l.id)} columns={[
          { id: 'name', header: 'Level', width: 220, render: (l) => <Button variant={l.id === selected ? 'secondary' : 'ghost'} size="sm" onClick={() => onSelect(l.id)}><SecurityLevelChip name={l.name} color={l.color} /></Button> },
          { id: 'key', header: 'Key', width: 140 }, { id: 'owner', header: 'Owner', width: 160 },
          { id: 'issues', header: 'Issues', width: 80 },
          { id: 'active', header: 'State', width: 100, render: (l) => <Chip tone={l.active ? 'success' : 'neutral'}>{l.active ? 'active' : 'archived'}</Chip> }]} />
      </Stack>
      <Dialog open={open} onClose={() => setOpen(false)} title="New security level" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" disabled={!name} onClick={add}>Create</Button></>}>
        <FormField label="Name" required><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField>
      </Dialog>
    </Stack>
  );
}
