import { DashboardPage } from '../../templates/index.js';
import { UsageMeter } from '../../ui-kit/UsageMeter/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export const settings = { group: 'Integrations', label: 'API usage', order: 60, perm: 'admin.settings' };

export default function AdminApiUsagePage() {
  const a = SEEDS.integrations.api;
  return (
    <DashboardPage title="API usage"
      widgets={[
        { id: 'req', title: 'Requests', span: 2, node: <Stack dir="col" gap="5" align="stretch">
          <UsageMeter label={`Requests per ${a.requests.window}`} used={a.requests.used} limit={a.requests.limit} unit="req" hint={`Plan ${a.plan}.`} />
          <UsageMeter label={`Complexity per ${a.cost.window}`} used={a.cost.used} limit={a.cost.limit} unit="pts" /></Stack> },
        { id: 'warn', title: 'Status', span: 1, node: <Banner tone="warning" title="80% of requests used.">Clients receive HTTP 429 with Retry-After at 100%.</Banner> },
        { id: 'hdr', title: 'Rate-limit headers', span: 3, node: <CodeBlock label="Response headers" code={a.headers} /> },
      ]} />
  );
}
