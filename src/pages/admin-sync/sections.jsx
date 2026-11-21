import { useState } from 'react';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { RadioGroup } from '../../ui-kit/Radio/index.jsx';
import { stateTone } from '../../data/format.js';
import { usePersistentState } from '../../store/usePersistentState.js';

const DIR = { in: 'One-way in', out: 'One-way out', 'two-way': 'Two-way' };
const OWNER = [{ id: 'draqen', label: 'Draqen owns' }, { id: 'external', label: 'External owns' }, { id: 'both', label: 'Both (two-way)', disabled: false }];
const POLICY = [{ id: 'lww', label: 'Last writer wins' }, { id: 'source', label: 'Source wins' }, { id: 'draqen', label: 'Draqen wins' }, { id: 'review', label: 'Manual review queue' }];

export function Connectors({ rows, internal, onToggle }) {
  const cols = [
    { id: 'name', header: 'Connector' }, { id: 'external', header: 'System' },
    { id: 'direction', header: 'Direction', render: (r) => <Chip tone={r.direction === 'two-way' && !internal ? 'warning' : 'neutral'}>{DIR[r.direction]}{r.direction === 'two-way' && !internal ? ' (inactive)' : ''}</Chip> },
    { id: 'state', header: 'State', render: (r) => <Chip tone={stateTone(r.state)}>{r.state}</Chip> },
    { id: 'act', header: '', render: (r) => <Button size="sm" onClick={() => onToggle(r.id)}>{r.paused ? 'Resume' : 'Pause'}</Button> },
  ];
  return <SimpleTable label="Connectors" columns={cols} rows={rows} />;
}

export function FieldOwnership({ fields, internal }) {
  const [owners, setOwners] = usePersistentState('admin-sync.owners', Object.fromEntries(fields.map((f) => [f.id, f.owner])));
  const [policy, setPolicy] = useState('lww');
  const opts = OWNER.map((o) => ({ ...o, disabled: o.id === 'both' && !internal }));
  return (
    <Stack dir="col" gap="4" align="stretch">
      <SimpleTable label="Field ownership" rows={fields} columns={[
        { id: 'field', header: 'Field' },
        { id: 'owner', header: 'Owner side', render: (r) => <Select aria-label={`Owner of ${r.field}`} value={owners[r.id]} options={opts} onChange={(v) => setOwners({ ...owners, [r.id]: v })} /> },
      ]} />
      <RadioGroup label="Conflict policy" name="policy" options={POLICY} value={policy} onChange={setPolicy} />
    </Stack>
  );
}

export function Health({ rows, errors }) {
  const lag = Math.max(...rows.map((r) => r.lag));
  const [skipped, setSkipped] = useState([]);
  const open = errors.filter((e) => !skipped.includes(e.id));
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Stack wrap>
        <StatTile label="Max lag" value={`${lag} s`} tone={lag > 30 ? 'warning' : 'success'} hint={lag > 30 ? 'Above 30 s' : 'Within target'} />
        <StatTile label="Open errors" value={open.length} tone={open.length ? 'warning' : 'success'} />
        <StatTile label="Connectors" value={rows.length} hint={`${rows.filter((r) => r.paused).length} paused`} />
      </Stack>
      <SimpleTable label="Error queue" rows={open} empty="No errors" columns={[
        { id: 'connector', header: 'Connector' }, { id: 'item', header: 'Item' }, { id: 'msg', header: 'Error' },
        { id: 'act', header: '', render: (r) => <Stack gap="2"><Button size="sm">Retry</Button><Button size="sm" variant="ghost" onClick={() => setSkipped([...skipped, r.id])}>Skip</Button></Stack> },
      ]} />
    </Stack>
  );
}
