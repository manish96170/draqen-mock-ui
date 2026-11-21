import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { IntegrationCard } from '../../ui-kit/IntegrationCard/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { GitPanel } from './GitPanel.jsx';
import { ChatPanel } from './ChatPanel.jsx';
import { EmailPanel } from './EmailPanel.jsx';
import { CrmPanel } from './CrmPanel.jsx';

export const settings = { group: 'Integrations', label: 'Integrations', order: 10, perm: 'admin.settings' };
const TABS = [['overview', 'Overview'], ['git', 'Git'], ['chat', 'Slack and Teams'], ['email', 'Email'], ['crm', 'CRM']].map(([id, label]) => ({ id, label }));
const TAB_OF = { git: 'git', chat: 'chat', email: 'email', crm: 'crm' };

export default function AdminIntegrationsPage() {
  const [tab, setTab] = useState('overview');
  const toast = useToast();
  const { entitled } = useCapabilities();
  return (
    <ListPage title="Integrations" subtitle="Credentials are encrypted and never shown again" toolbar={<Tabs label="Integration sections" tabs={TABS} value={tab} onChange={setTab} />}>
      <TabPanel id="overview" value={tab}>
        <Stack gap="4" wrap align="stretch">
          {SEEDS.integrations.cards.map((c) => (
            <IntegrationCard key={c.id} {...c} plan={c.feature && !entitled(c.feature) ? c.plan : undefined}
              actions={<><Button onClick={() => setTab(TAB_OF[c.group])}>Configure</Button>{c.status === 'connected' && <Button variant="ghost" onClick={() => toast.push({ title: `${c.title} disconnected (mock)` })}>Disconnect</Button>}</>} />
          ))}
        </Stack>
      </TabPanel>
      <TabPanel id="git" value={tab}><GitPanel /></TabPanel>
      <TabPanel id="chat" value={tab}><ChatPanel /></TabPanel>
      <TabPanel id="email" value={tab}><EmailPanel /></TabPanel>
      <TabPanel id="crm" value={tab}><EntitlementLock feature="crm"><CrmPanel /></EntitlementLock></TabPanel>
    </ListPage>
  );
}
