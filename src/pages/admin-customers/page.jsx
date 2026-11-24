import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { Orgs } from './Orgs.jsx';
import { Sharing } from './Sharing.jsx';

export const settings = { group: 'access', label: 'Customer requests (settings)', order: 40, feature: 'customers', perm: 'admin.access' };

export default function AdminCustomersPage() {
  const t = useT();
  const [tab, setTab] = useState('orgs');
  return (
    <ListPage title={t('admin.customers.title')} toolbar={<Tabs label={t('admin.customers.title')} value={tab} onChange={setTab} tabs={[{ id: 'orgs', label: 'Organisations' }, { id: 'sharing', label: 'Sharing' }]} />}
      banner={tab === 'sharing' ? <Banner tone="info">Cross-company sharing is an Enterprise feature. Company C sees nothing; grants are not transitive.</Banner> : null}>
      <TabPanel id="orgs" value={tab}><Orgs /></TabPanel>
      <TabPanel id="sharing" value={tab}><Sharing /></TabPanel>
    </ListPage>
  );
}
