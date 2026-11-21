import { useState } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const A = SEEDS.automation;
const TONE = { ok: 'success', skipped: 'neutral', error: 'danger' };
export function RunHistory({ rules }) {
  const [rule, setRule] = useState('');
  const [open, setOpen] = useState(null);
  const rows = A.runs.filter((r) => !rule || r.ruleId === rule);
  const name = (id) => rules.find((r) => r.id === id)?.name || id;
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Stack gap="3"><Select aria-label="Rule" options={[{ id: '', label: 'All rules' }, ...rules.map((r) => ({ id: r.id, label: r.name }))]} value={rule} onChange={setRule} /><Chip>Retention 90 days</Chip></Stack>
      <Stack dir="col" height="260px" align="stretch">
        <DataTable label="Run history" rows={rows} rowHeight={40} onRowOpen={setOpen} columns={[
          { id: 'at', header: 'Time', width: 150 }, { id: 'ruleId', header: 'Rule', width: 240, render: (r) => name(r.ruleId) },
          { id: 'matched', header: 'Matched', width: 90, render: (r) => (r.matched ? 'Yes' : 'No') },
          { id: 'result', header: 'Result', width: 100, render: (r) => <Chip tone={TONE[r.result]}>{r.result}</Chip> },
          { id: 'summary', header: 'Actions', width: 220 }, { id: 'ms', header: 'ms', width: 70 },
          { id: 'why', header: '', width: 140, render: (r) => <Button size="sm" variant="ghost" onClick={() => setOpen(r)}>Why?</Button> },
        ]} />
      </Stack>
      {open && (
        <Banner tone={open.result === 'ok' ? 'success' : open.result === 'error' ? 'danger' : 'info'} onDismiss={() => setOpen(null)}
          title={open.matched ? `Why it ran: ${name(open.ruleId)}` : `Why it did not run: ${name(open.ruleId)}`}>{open.reason}</Banner>
      )}
    </Stack>
  );
}
