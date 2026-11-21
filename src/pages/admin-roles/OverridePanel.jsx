import { useState } from 'react';
import { Drawer } from '../../ui-kit/Drawer/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { RadioGroup } from '../../ui-kit/Radio/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SCOPE_TYPES, ROLE_COLS, PERM_GROUPS } from '../../data/seeds/access.js';

const atoms = PERM_GROUPS.flatMap((g) => g.children.map((c) => ({ id: c.id, label: c.id })));

/** "Add scoped override": scope type + target + permission change (workspace-level edits stay in the matrix). */
export function OverridePanel({ open, onClose, onAdd }) {
  const [f, setF] = useState({ role: 'developer', scope: 'team', target: '', atom: 'issue.update', state: 'deny' });
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const save = () => { onAdd({ role: f.role, scope: f.scope, target: f.target, change: `${f.atom}: ${f.state === 'allow' ? 'Allow' : 'Deny'}` }); onClose(); };
  return (
    <Drawer open={open} onClose={onClose} title="Add scoped override" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!f.target} onClick={save}>Add override</Button></>}>
      <Stack dir="col" align="stretch" gap="5">
        <FormField label="Role"><Select value={f.role} onChange={set('role')} options={ROLE_COLS.map((r) => ({ id: r.id, label: r.label }))} /></FormField>
        <FormField label="Scope type"><Select value={f.scope} onChange={set('scope')} options={SCOPE_TYPES.map((s) => ({ id: s, label: s }))} /></FormField>
        <FormField label={`Target ${f.scope}`} hint="Example: UAT -> In Progress, Acme Corp, Resolution notes on Support Request"><Input value={f.target} onChange={(e) => set('target')(e.target.value)} /></FormField>
        <FormField label="Permission"><Select value={f.atom} onChange={set('atom')} options={atoms} /></FormField>
        <RadioGroup label="Effect" value={f.state} onChange={set('state')} options={[{ id: 'allow', label: 'Allow' }, { id: 'deny', label: 'Deny (explicit deny wins)' }]} />
      </Stack>
    </Drawer>
  );
}
