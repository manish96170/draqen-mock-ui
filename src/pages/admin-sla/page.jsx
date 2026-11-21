import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { Policies } from './Policies.jsx';
import { Calendars } from './Calendars.jsx';
import { PauseAndEscalation, Reports, Overrides } from './Rest.jsx';

export const settings = { group: 'Support', label: 'SLA', order: 10, feature: 'sla', perm: 'admin.settings' };
const TABS = [['policies', 'Policies'], ['calendars', 'Calendars'], ['pause', 'Pause and escalation'], ['reports', 'Reports'], ['overrides', 'Overrides']].map(([id, label]) => ({ id, label }));

export default function AdminSlaPage({ query }) {
  const [tab, setTab] = useState(TABS.some((x) => x.id === query?.tab) ? query.tab : 'policies');
  const toast = useToast();
  return (
    <ListPage title="SLA" subtitle="Policies are versioned; changes apply to new tickets" actions={<Button variant="primary" onClick={() => toast.push({ title: 'Policy saved (new version)', kind: 'success' })}>Save policy</Button>}
      toolbar={<Tabs label="SLA sections" tabs={TABS} value={tab} onChange={setTab} />}>
      <TabPanel id="policies" value={tab}><Policies /></TabPanel>
      <TabPanel id="calendars" value={tab}><Calendars /></TabPanel>
      <TabPanel id="pause" value={tab}><PauseAndEscalation /></TabPanel>
      <TabPanel id="reports" value={tab}><Reports /></TabPanel>
      <TabPanel id="overrides" value={tab}><Overrides /></TabPanel>
    </ListPage>
  );
}
