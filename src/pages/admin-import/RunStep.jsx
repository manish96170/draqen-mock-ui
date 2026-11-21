import { useState } from 'react';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { stateTone } from '../../data/format.js';
import { useRun } from './useRun.js';

export function StepDryRun({ s, set }) {
  const d = SEEDS.adminData;
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Switch checked={s.dry} onChange={(v) => set({ dry: v })} label="Run a dry run first (simulated, nothing is written)" />
      {s.dry ? (
        <>
          <SimpleTable label="Dry run report" rows={d.importEntities} columns={[{ id: 'label', header: 'Entity' }, { id: 'total', header: 'Would create', align: 'end' }]} />
          <Banner tone="warning" title="3 warnings">Unmapped value "QA Hold", 1 attachment over 25 MB, 1 workflow gate conflict (bypass_gates is audited).</Banner>
          <Stack><Button icon="download">Download report</Button></Stack>
        </>
      ) : <Banner tone="info">Skipping the dry run. You can still roll back after the import.</Banner>}
    </Stack>
  );
}

export function StepRun() {
  const d = SEEDS.adminData;
  const run = useRun(d.importEntities);
  const [confirm, setConfirm] = useState(false);
  const errs = run.state === 'idle' ? [] : d.importErrors;
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Stack gap="3"><Chip tone={stateTone(run.state)}>{run.state}</Chip>
        {run.state === 'idle' && <Button variant="primary" onClick={run.start}>Start import</Button>}
        {run.state === 'running' && <Button onClick={run.pause}>Pause</Button>}
        {run.state === 'paused' && <Button onClick={run.resume}>Resume</Button>}
        {['completed', 'paused'].includes(run.state) && <Button variant="danger" onClick={() => setConfirm(true)}>Roll back…</Button>}</Stack>
      {d.importEntities.map((e) => <div key={e.id}><span>{e.label}: {run.done[e.id].toLocaleString()} / {e.total.toLocaleString()}</span><ProgressBar value={Math.round((run.done[e.id] / e.total) * 100)} label={e.label} tone={run.state === 'completed' ? 'success' : 'accent'} /></div>)}
      <SimpleTable label="Errors" rows={errs} empty="No errors" columns={[{ id: 'key', header: 'Item' }, { id: 'msg', header: 'Error' }, { id: 'r', header: '', render: () => <Button size="sm">Retry</Button> }]} />
      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Roll back this import?" footer={<><Button onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" onClick={() => { run.rollback(); setConfirm(false); }}>Delete everything it created</Button></>}>
        <Banner tone="danger">Deletes {Object.values(run.done).reduce((a, b) => a + b, 0).toLocaleString()} items. Blocked once users edited imported items unless forced.</Banner>
      </Dialog>
    </Stack>
  );
}
