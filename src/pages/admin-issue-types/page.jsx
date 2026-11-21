import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { TypeList } from './TypeList.jsx';
import { RuleMatrices } from './RuleMatrices.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'workflow', label: 'Issue types', order: 10, perm: 'admin.workflow' };

export default function AdminIssueTypesPage() {
  const t = useT();
  const [types, setTypes] = usePersistentState('admin-issue-types.types', SEEDS.adminConfig.issueTypes);
  const [tab, setTab] = useState('list');
  const [edit, setEdit] = useState(null);
  const tabs = [{ id: 'list', label: 'Types' }, { id: 'hierarchy', label: 'Hierarchy rules' }, { id: 'teams', label: `Per-${t.term('team')} enablement` }, { id: 'workflow', label: 'Workflow binding' }];
  return (
    <ListPage title={`${t.term('issue')} types`} subtitle="Workspace-level; changes apply immediately"
      actions={<Button variant="primary" icon="plus" onClick={() => setEdit({ id: '', name: '', plural: '', icon: 'check', color: '#3e63dd', level: 3, children: [], workflow: 'software', teams: [] })}>New type</Button>}
      toolbar={<Tabs label="Issue type sections" tabs={tabs} value={tab} onChange={setTab} />}
      banner={<Banner tone="info">Issue types are named separately from the {t.term('issue', true)} term. Rebinding a workflow with existing {t.term('issue', true)} asks for a status mapping.</Banner>}>
      <TabPanel id="list" value={tab}><TypeList types={types} setTypes={setTypes} edit={edit} setEdit={setEdit} /></TabPanel>
      {['hierarchy', 'teams', 'workflow'].map((m) => <TabPanel key={m} id={m} value={tab}><RuleMatrices mode={m} types={types} setTypes={setTypes} /></TabPanel>)}
    </ListPage>
  );
}
