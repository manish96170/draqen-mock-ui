import { useState } from 'react';
import { useSelector } from 'react-redux';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { useCustomers } from '../../store/customers360.js';
import { useSupport, supportActions } from '../../store/support.js';
import { useT } from '../../i18n/index.jsx';
import { HealthChip } from './Badges.jsx';
import { OverviewTab, ContactsTab } from './OverviewTab.jsx';
import { TicketsTab, RequestsTab } from './TicketsTab.jsx';
import { ProjectsTab, SlaTab, ActivityTab } from './ContractTabs.jsx';
import { SettingsTab } from './SettingsTab.jsx';

const TABS = ['overview', 'contacts', 'tickets', 'requests', 'projects', 'sla', 'activity', 'settings'];

export default function CustomerDetailPage({ params }) {
  const t = useT();
  const c = useCustomers().find((x) => x.id === params.id);
  const { requests } = useSupport();
  const members = useSelector((s) => s.members.entities);
  const [tab, setTab] = useState('overview');
  if (!c) return <EmptyState icon="building" title={t('sup.customers.notfound')} />;
  const reqs = requests.filter((r) => r.customerId === c.id);
  const counts = { tickets: c.tickets.length, requests: reqs.length, contacts: c.contacts.length, projects: c.projects.length };
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: t.term('customer', true), href: '#/customers' }, { label: c.name }]} />} title={c.name}
      meta={<Stack gap="4"><Chip tone="accent">{c.tier}</Chip><HealthChip score={c.health} t={t} />{c.flags.map((f) => <Chip key={f} tone="danger" icon="flag">{f}</Chip>)}<span>{c.domain}</span></Stack>}
      actions={<Button icon="users" onClick={() => supportActions.patchCustomer(c.id, { flags: [...c.flags, 'Merge review'] })}>{t('sup.customers.merge')}</Button>}
      tabs={<Tabs label={t('sup.customers.sections')} value={tab} onChange={setTab} tabs={TABS.map((id) => ({ id, label: t(`sup.customers.tab.${id}`), count: counts[id] }))} />}>
      <TabPanel id="overview" value={tab}><OverviewTab c={c} t={t} /></TabPanel>
      <TabPanel id="contacts" value={tab}><ContactsTab c={c} t={t} /></TabPanel>
      <TabPanel id="tickets" value={tab}><TicketsTab c={c} t={t} /></TabPanel>
      <TabPanel id="requests" value={tab}><RequestsTab rows={reqs} t={t} /></TabPanel>
      <TabPanel id="projects" value={tab}><ProjectsTab c={c} t={t} /></TabPanel>
      <TabPanel id="sla" value={tab}><SlaTab c={c} t={t} /></TabPanel>
      <TabPanel id="activity" value={tab}><ActivityTab c={c} t={t} members={members} /></TabPanel>
      <TabPanel id="settings" value={tab}><SettingsTab c={c} t={t} /></TabPanel>
    </DetailPage>
  );
}
