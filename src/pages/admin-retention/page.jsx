import { useState } from 'react';
import { SettingsPage } from '../../templates/index.js';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { fmtBytes } from '../../data/format.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Data', label: 'Retention', order: 50, feature: 'retention', perm: 'admin.data' };
const IMP = [{ id: 'unmarked', label: 'Unmarked' }, { id: 'not-important', label: 'Not important' }, { id: 'keep', label: 'Keep' }];

export default function AdminRetentionPage() {
  const t = useT();
  const { push } = useToast();
  const d = SEEDS.adminData;
  const [days, setDays] = usePersistentState('admin-retention.days', Object.fromEntries(d.retention.map((p) => [p.id, p.days])));
  const [items, setItems] = usePersistentState('admin-retention.items', d.retentionItems);
  const [confirm, setConfirm] = useState(false);
  const doomed = items.filter((i) => i.importance === 'not-important');
  const freed = doomed.reduce((n, i) => n + i.bytes, 0);
  const purge = () => { setItems(items.filter((i) => i.importance !== 'not-important')); setConfirm(false); push({ title: `Deleted ${doomed.length} items, freed ${fmtBytes(freed)}`, kind: 'success' }); };
  return (
    <SettingsPage title="Retention" description="Policies per workspace; changes are audited."
      sections={[
        { id: 'policies', title: 'Policies', content: <SimpleTable label="Retention policies" rows={d.retention} columns={[{ id: 'label', header: 'Data' },
          { id: 'days', header: 'Days', render: (r) => <Input type="number" min="1" aria-label={`${r.label} days`} value={days[r.id]} onChange={(e) => setDays({ ...days, [r.id]: e.target.value })} /> },
          { id: 'bytes', header: 'Next cleanup frees', align: 'end', render: (r) => fmtBytes(r.bytes) }]} /> },
        { id: 'importance', title: 'Importance marking', description: `Mark ${t.term('issue', true)} you can drop. "Keep" is never deleted.`, content: (
          <Stack dir="col" gap="4" align="stretch">
            <SimpleTable label="Items" rows={items} empty="Nothing left to review" columns={[{ id: 'key', header: 'Key' }, { id: 'title', header: 'Title' }, { id: 'bytes', header: 'Size', render: (r) => fmtBytes(r.bytes) },
              { id: 'importance', header: 'Importance', render: (r) => <Select aria-label={`Importance of ${r.key}`} value={r.importance} options={IMP} onChange={(v) => setItems(items.map((x) => (x.id === r.id ? { ...x, importance: v } : x)))} /> }]} />
            <Stack><StatTile label="Not important" value={doomed.length} /><StatTile label="Freed bytes (preview)" value={fmtBytes(freed)} hint="Not applied until you confirm" /></Stack>
            <div><Button variant="danger" disabled={!doomed.length} onClick={() => setConfirm(true)}>Delete not important…</Button></div>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Delete not important items?" footer={<><Button onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" onClick={purge}>Delete {doomed.length}</Button></>}>
    <Banner tone="danger">This permanently removes {doomed.length} items and frees {fmtBytes(freed)}. It cannot be undone.</Banner>
  </Dialog>

          </Stack>) },
      ]} />
  );
}
