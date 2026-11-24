import { useState } from 'react';
import { WizardPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { StepSource, StepConnect, StepScope } from './StepSource.jsx';
import { StepMap } from './StepMap.jsx';
import { StepDryRun, StepRun } from './RunStep.jsx';
import { History } from './History.jsx';
import { ImportExportTabs } from '../../store/ImportExportTabs.jsx';

export const settings = { group: 'Data', label: 'Import & export', order: 10, feature: 'import', perm: 'admin.data' };
const STEPS = ['Source', 'Connect', 'Scope', 'Mapping', 'Dry run', 'Run'].map((title) => ({ id: title, title }));
const INIT = { source: 'jira-cloud', mode: 'file', connected: false, scope: ['ENG'], openOnly: false, archived: false, attachments: true, userMap: {}, maps: {}, tab: 'users', dry: true };

export default function AdminImportPage() {
  const t = useT();
  const [tab, setTab] = useState('wizard');
  const [i, setI] = useState(0);
  const [s, setS] = useState(INIT);
  const set = (p) => setS((x) => ({ ...x, ...p }));
  const Step = [StepSource, StepConnect, StepScope, StepMap, StepDryRun, StepRun][i];
  const canNext = i !== 1 || s.connected;
  return (
    <>
      <ImportExportTabs active="import" />
      <Tabs label="Import" value={tab} onChange={setTab} tabs={[{ id: 'wizard', label: 'New import' }, { id: 'history', label: 'Job history' }]} />
      <TabPanel id="wizard" value={tab}>
        <WizardPage title={`Import ${t.term('issue', true)}`} steps={STEPS} current={i} canNext={canNext} onBack={() => setI(i - 1)} onNext={() => setI(i + 1)} onFinish={() => setTab('history')}>
          <Step s={s} set={set} />
        </WizardPage>
      </TabPanel>
      <TabPanel id="history" value={tab}><History /></TabPanel>
    </>
  );
}
