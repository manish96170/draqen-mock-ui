import { ListPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Instance', label: 'Jobs and queues', order: 70, feature: null, perm: 'instance.superadmin' };

export default function InstanceJobsPage() {
  const { push } = useToast();
  const [rows, setRows] = usePersistentState('instance-jobs.rows', SEEDS.instanceAdmin.queues);
  const upd = (id, p) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  return (
    <ListPage title="Jobs and queues" subtitle="Schedulers, failures, retries">
      <SimpleTable label="Queues" rows={rows} columns={[{ id: 'name', header: 'Queue' }, { id: 'depth', header: 'Waiting', align: 'end' }, { id: 'failed', header: 'Failed', align: 'end', render: (r) => (r.failed ? <Chip tone="danger">{r.failed}</Chip> : 0) }, { id: 'last', header: 'Last run' },
        { id: 'state', header: 'State', render: (r) => <Chip tone={r.paused ? 'neutral' : 'success'}>{r.paused ? 'paused' : 'running'}</Chip> },
        { id: 'act', header: '', render: (r) => (
          <Stack gap="2"><Button size="sm" disabled={!r.failed} onClick={() => { upd(r.id, { failed: 0 }); push({ title: `Retried failures in ${r.name}` }); }}>Retry failed</Button>
            <Button size="sm" onClick={() => upd(r.id, { paused: !r.paused })}>{r.paused ? 'Resume' : 'Pause'}</Button>
            <Button size="sm" onClick={() => push({ title: `${r.name} started`, kind: 'success' })}>Run now</Button></Stack>) }]} />
    </ListPage>
  );
}
