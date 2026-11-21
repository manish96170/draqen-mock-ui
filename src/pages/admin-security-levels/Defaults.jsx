import { useState } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { LEVEL_DEFAULTS } from '../../data/seeds/access.js';
import { usePersistentState } from '../../store/usePersistentState.js';

/** Default level per team / project / issue type (applied on create when the creator may use it). */
export function Defaults({ levels }) {
  const [rows, setRows] = usePersistentState('admin-security-levels.rows', LEVEL_DEFAULTS);
  const [f, setF] = useState({ scope: 'team', target: '', level: levels[0].id });
  const name = (id) => levels.find((l) => l.id === id)?.name;
  return (
    <Stack dir="col" align="stretch" gap="5">
      <Stack wrap>
        <Select aria-label="Scope" value={f.scope} onChange={(v) => setF({ ...f, scope: v })} options={['team', 'project', 'issue_type'].map((s) => ({ id: s, label: s.replace('_', ' ') }))} />
        <Input aria-label="Target" placeholder="Target name" value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} />
        <Select aria-label="Default level" value={f.level} onChange={(v) => setF({ ...f, level: v })} options={levels.map((l) => ({ id: l.id, label: l.name }))} />
        <Button disabled={!f.target} onClick={() => { setRows((r) => [...r, { id: `d${r.length + 9}`, ...f }]); setF({ ...f, target: '' }); }}>Add default</Button>
      </Stack>
      <Stack dir="col" align="stretch" height="220px">
        <DataTable label="Default levels" rows={rows} rowHeight={40} columns={[
          { id: 'scope', header: 'Scope', width: 120 }, { id: 'target', header: 'Target', width: 220 }, { id: 'level', header: 'Default level', width: 200, render: (r) => name(r.level) },
          { id: 'x', header: '', width: 100, render: (r) => <Button size="sm" onClick={() => setRows((l) => l.filter((x) => x.id !== r.id))}>Remove</Button> }]} />
      </Stack>
    </Stack>
  );
}
