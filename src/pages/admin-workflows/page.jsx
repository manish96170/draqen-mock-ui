import { useState } from 'react';
import { MatrixEditorPage } from '../../templates/index.js';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { useDraftState } from '../../store/useDraftState.js';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { StatusEditor } from './StatusEditor.jsx';
import { TransitionEditor } from './TransitionEditor.jsx';
import { VisibilityMatrix } from './VisibilityMatrix.jsx';

export const settings = { group: 'workflow', label: 'Workflows', order: 20, perm: 'admin.workflow' };

const initial = () => ({ ...Object.fromEntries(Object.entries(SEEDS.adminConfig.workflowStatuses).map(([k, v]) => [k, { statuses: v, transitions: {}, strict: SEEDS.adminConfig.workflows.find((w) => w.id === k).strict }])) });

export default function AdminWorkflowsPage({ query }) {
  const t = useT();
  const d = useDraftState(initial);
  const [wf, setWf] = useState('software');
  const [tab, setTab] = useState(['statuses', 'transitions', 'visibility'].includes(query?.tab) ? query.tab : 'statuses');
  const cur = d.value[wf];
  const patch = (p) => d.set((v) => ({ ...v, [wf]: { ...v[wf], ...p } }));
  const info = SEEDS.adminConfig.workflows.find((w) => w.id === wf);
  const tabs = [{ id: 'statuses', label: t.term('status', true) }, { id: 'transitions', label: 'Transitions', count: cur.strict ? undefined : 0 }, { id: 'visibility', label: 'Visibility' }];
  return (
    <MatrixEditorPage title="Workflows" description="Draft and publish. Visibility changes apply immediately." dirty={d.dirty} changes={d.changes} before={d.before} after={d.after} onPublish={d.publish} onDiscard={d.discard}
      toolbar={<>
        <Select aria-label="Workflow" options={SEEDS.adminConfig.workflows.map((w) => ({ id: w.id, label: w.name }))} value={wf} onChange={setWf} />
        <Chip>{info.teams} {t.term('team', true)}</Chip><Chip>{info.types} types</Chip><Chip>{info.issues} {t.term('issue', true)}</Chip>
        <Tabs label="Workflow sections" tabs={tabs} value={tab} onChange={setTab} />
      </>}>
      <TabPanel id="statuses" value={tab}><StatusEditor wf={cur} workflowId={wf} patch={patch} /></TabPanel>
      <TabPanel id="transitions" value={tab}><TransitionEditor wf={cur} patch={patch} /></TabPanel>
      <TabPanel id="visibility" value={tab}><VisibilityMatrix statuses={cur.statuses} /></TabPanel>
    </MatrixEditorPage>
  );
}
