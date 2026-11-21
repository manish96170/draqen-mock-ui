import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export function DeliveryLog({ hook }) {
  const toast = useToast();
  const rows = SEEDS.integrations.deliveries.filter((d) => d.webhookId === hook?.id);
  return (
    <SectionCard title={`Delivery log: ${hook?.url || ''}`} actions={<Button onClick={() => toast.push({ title: 'Test event sent', kind: 'success' })}>Send test event</Button>}>
      <Stack dir="col" gap="4" align="stretch">
        <Stack dir="col" height="140px" align="stretch">
          <DataTable label="Deliveries" rows={rows} rowHeight={36} columns={[
            { id: 'at', header: 'Time', width: 150 }, { id: 'event', header: 'Event', width: 170 },
            { id: 'status', header: 'Status', width: 90, render: (r) => <Chip tone={r.status < 300 ? 'success' : 'danger'} icon={r.status < 300 ? 'check' : 'warning'}>{r.status}</Chip> },
            { id: 'attempts', header: 'Attempts', width: 80 }, { id: 'ms', header: 'ms', width: 70 },
            { id: 'act', header: '', width: 100, render: () => <Button size="sm" onClick={() => toast.push({ title: 'Redelivery queued' })}>Redeliver</Button> }]} />
        </Stack>
        <CodeBlock label="Payload sample" code={'{\n  "type": "Issue",\n  "action": "update",\n  "data": { "key": "DQ-123", "status": "In Review" }\n}'} />
      </Stack>
    </SectionCard>
  );
}
