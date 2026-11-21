import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export function Incoming({ rules }) {
  const toast = useToast();
  const rows = SEEDS.automation.incoming;
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Stack dir="col" height="200px" align="stretch">
        <DataTable label="Incoming webhooks" rows={rows} rowHeight={40} columns={[
          { id: 'ruleId', header: 'Rule', width: 240, render: (r) => rules.find((x) => x.id === r.ruleId)?.name },
          { id: 'secretHint', header: 'Secret', width: 140 }, { id: 'allowList', header: 'IP allow-list', width: 130, render: (r) => r.allowList || 'Off' },
          { id: 'lastReceipt', header: 'Last receipt', width: 150 },
          { id: 'rot', header: '', width: 120, render: () => <Button size="sm" onClick={() => toast.push({ title: 'Secret rotated. Shown once.', kind: 'success' })}>Rotate secret</Button> },
        ]} />
      </Stack>
      <CodeBlock label="Endpoint and payload mapping (idempotent with Webhook-Id)" code={`POST ${rows[0].url}\nWebhook-Id: <unique id>\nMapping: ${rows[0].mapping}`} onCopy={() => toast.push({ title: 'Copied' })} />
    </Stack>
  );
}
