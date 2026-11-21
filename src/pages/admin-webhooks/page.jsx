import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { CreateWebhook } from './CreateWebhook.jsx';
import { DeliveryLog } from './DeliveryLog.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Integrations', label: 'Webhooks', order: 20, feature: 'webhooks', perm: 'admin.automation' };

export default function AdminWebhooksPage() {
  const [hooks, setHooks] = usePersistentState('admin-webhooks.hooks', SEEDS.integrations.webhooks);
  const [sel, setSel] = useState(hooks[0].id);
  const [creating, setCreating] = useState(false);
  const off = hooks.filter((h) => h.autoDisabled);
  return (
    <ListPage title="Webhooks" subtitle="Outbound events" actions={<Button variant="primary" icon="plus" onClick={() => setCreating(true)}>New webhook</Button>}
      banner={off.map((h) => <Banner key={h.id} tone="danger" title="Webhook auto-disabled." action={<Button size="sm" onClick={() => setHooks((l) => l.map((x) => (x.id === h.id ? { ...x, enabled: true, autoDisabled: false, failing: 0 } : x)))}>Re-enable</Button>}>{h.url} failed {h.failing} times in a row.</Banner>)}>
      <Stack dir="col" gap="5" align="stretch">
        <Stack dir="col" height="200px" align="stretch">
          <DataTable label="Webhooks" rows={hooks} rowHeight={40} onRowOpen={(h) => setSel(h.id)} columns={[
            { id: 'url', header: 'URL', width: 260 }, { id: 'resources', header: 'Resources', width: 170, render: (r) => r.resources.join(', ') }, { id: 'team', header: 'Team', width: 110 },
            { id: 'flags', header: 'Data', width: 190, render: (r) => <Stack gap="2">{r.internal && <Chip tone="warning" icon="lock">Internal</Chip>}{r.restricted && <Chip tone="warning" icon="lock">Restricted</Chip>}</Stack> },
            { id: 'failing', header: 'Failures', width: 80 },
            { id: 'enabled', header: 'Enabled', width: 90, render: (r) => <Switch checked={r.enabled} onChange={(v) => setHooks((l) => l.map((x) => (x.id === r.id ? { ...x, enabled: v } : x)))} /> }]} />
        </Stack>
        <DeliveryLog hook={hooks.find((h) => h.id === sel)} />
      </Stack>
      <CreateWebhook open={creating} onClose={() => setCreating(false)} onCreate={(h) => { setHooks((l) => [...l, { ...h, id: `wh-${l.length + 1}`, enabled: true, failing: 0, lastDelivery: 'Never' }]); setCreating(false); }} />
    </ListPage>
  );
}
