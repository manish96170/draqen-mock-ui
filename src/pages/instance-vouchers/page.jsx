import { useState } from 'react';
import { SettingsPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export const settings = { group: 'Instance', label: 'Vouchers', order: 60, feature: null, perm: 'instance.superadmin' };

export default function InstanceVouchersPage() {
  const { push } = useToast();
  const programs = SEEDS.instanceAdmin.programs;
  const [prog, setProg] = useState('edu');
  const [n, setN] = useState('10');
  return (
    <SettingsPage title="Vouchers" description="Programs and code batches."
      sections={[
        { id: 'programs', title: 'Programs', content: <SimpleTable label="Programs" rows={programs} columns={[{ id: 'label', header: 'Program' }, { id: 'discount', header: 'Benefit' }, { id: 'redeemed', header: 'Redeemed', align: 'end' }]} /> },
        { id: 'generate', title: 'Generate codes', content: (
          <Stack gap="3" wrap><Select aria-label="Program" value={prog} onChange={setProg} options={programs.map((p) => ({ id: p.id, label: p.label }))} />
            <Input type="number" aria-label="Number of codes" value={n} onChange={(e) => setN(e.target.value)} />
            <Button variant="primary" onClick={() => push({ title: `${n} ${prog} codes generated`, kind: 'success' })}>Generate</Button></Stack>) },
      ]} />
  );
}
