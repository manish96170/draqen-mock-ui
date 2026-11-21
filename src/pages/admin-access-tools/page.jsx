import { useState } from 'react';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { ListPage } from '../../templates/index.js';
import { useT } from '../../i18n/index.jsx';
import { ViewAs } from './ViewAs.jsx';
import { Explainer } from './Explainer.jsx';
import { Requests } from './Requests.jsx';
import { Review } from './Review.jsx';

export const settings = { group: 'access', label: 'Access tools', order: 50, perm: 'admin.access' };
const TABS = [{ id: 'viewas', label: 'View as' }, { id: 'explain', label: "Why can't I?" }, { id: 'requests', label: 'Access requests', count: 2 }, { id: 'elevation', label: 'Elevation' }, { id: 'review', label: 'Access review' }];

export default function AdminAccessToolsPage({ query }) {
  const t = useT();
  const [tab, setTab] = useState(TABS.some((x) => x.id === query?.tab) ? query.tab : 'viewas');
  return (
    <ListPage title={t('admin.tools.title')} toolbar={<Tabs label={t('admin.tools.title')} tabs={TABS} value={tab} onChange={setTab} />}>
      <TabPanel id="viewas" value={tab}><ViewAs /></TabPanel>
      <TabPanel id="explain" value={tab}><Explainer initialUser={query?.user} /></TabPanel>
      <TabPanel id="requests" value={tab}><Requests kind="request" /></TabPanel>
      <TabPanel id="elevation" value={tab}><Requests kind="elevation" /></TabPanel>
      <TabPanel id="review" value={tab}><Review /></TabPanel>
    </ListPage>
  );
}
