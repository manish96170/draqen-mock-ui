import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SCOPE_TYPES, ROLE_COLS } from '../../data/seeds/access.js';

/** Scoped overrides per role, filterable by scope type. */
export function OverrideList({ overrides, onAdd }) {
  const [scope, setScope] = useState('');
  const rows = overrides.filter((o) => !scope || o.scope === scope);
  return (
    <SectionCard title="Scoped overrides" description="Grants or restrictions below workspace level"
      actions={<Stack><Select aria-label="Filter by scope" value={scope} onChange={setScope} options={[{ id: '', label: 'All scopes' }, ...SCOPE_TYPES.map((s) => ({ id: s, label: s }))]} /><Button icon="plus" onClick={onAdd}>Add scoped override</Button></Stack>}>
      <Stack dir="col" align="stretch" height="180px">
        <DataTable label="Scoped overrides" rows={rows} rowHeight={36} columns={[
          { id: 'role', header: 'Role', width: 150, render: (o) => ROLE_COLS.find((r) => r.id === o.role)?.label },
          { id: 'scope', header: 'Scope', width: 110, render: (o) => <Chip>{o.scope}</Chip> },
          { id: 'target', header: 'Target', width: 240 }, { id: 'change', header: 'Change', width: 320 }]} />
      </Stack>
    </SectionCard>
  );
}
