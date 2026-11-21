import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { stateTone } from '../../data/format.js';

export function History() {
  return (
    <SimpleTable label="Import job history" rows={SEEDS.adminData.importJobs} columns={[{ id: 'id', header: 'Job' }, { id: 'source', header: 'Source' }, { id: 'when', header: 'Started' }, { id: 'items', header: 'Items', align: 'end' },
      { id: 'state', header: 'State', render: (r) => <Chip tone={stateTone(r.state)}>{r.state}</Chip> },
      { id: 'act', header: '', render: (r) => <Stack gap="2"><Button size="sm">Logs</Button><Button size="sm">Re-run changed</Button><Button size="sm" variant="danger" disabled={!r.rollback}>Roll back</Button></Stack> }]} />
  );
}
