import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { CapabilityContext } from '../../ui-kit/_core/layers.jsx';
import { PERSONAS } from '../../personas/personas.js';

const READ = (p) => /(^|\.)(view|view_org)$/.test(p);

/** View-as: pick a persona, preview with a banner and writes disabled (read-only token). Audited (mock). */
export function ViewAs() {
  const [who, setWho] = useState('');
  const [customerMode, setCustomerMode] = useState(false);
  const p = PERSONAS.find((x) => x.id === who);
  const caps = { can: (perm) => !perm || (!!p && p.perms.includes(perm) && READ(perm)), entitled: () => true, planFor: () => null };
  return (
    <Stack dir="col" align="stretch" gap="5">
      <SectionCard title="View as" description="See the app as another user or role. Read-only, short-lived, audit logged.">
        <Stack wrap gap="5">
          <Select aria-label="View as" value={who} onChange={setWho} options={[{ id: '', label: 'Choose a user or role' }, ...PERSONAS.map((x) => ({ id: x.id, label: x.label }))]} />
          <Switch label="Customer mode preview" checked={customerMode} onChange={setCustomerMode} />
          {p && <Button onClick={() => setWho('')}>Exit view as</Button>}
        </Stack>
      </SectionCard>
      {p && (
        <CapabilityContext.Provider value={caps}>
          <Banner tone="warning" title={`Viewing as ${p.label}${customerMode ? ' (customer portal preview)' : ''}.`}>All changes are disabled. Your actions are logged.</Banner>
          <SectionCard title="Preview of what this persona can do">
            <Stack wrap>
              {[['issue.create', 'Create issue'], ['issue.update', 'Edit issue'], ['issue.delete', 'Delete issue'], ['admin.settings', 'Open settings']].map(([perm, label]) => (
                <PermissionGate key={perm} perm={perm} mode="disable"><Button>{label}</Button></PermissionGate>))}
            </Stack>
          </SectionCard>
        </CapabilityContext.Provider>
      )}
    </Stack>
  );
}
