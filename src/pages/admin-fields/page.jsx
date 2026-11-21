import { useMemo, useState } from 'react';
import { MatrixEditorPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { SplitPane } from '../../ui-kit/SplitPane/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { useDraftState } from '../../store/useDraftState.js';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { LAYERS, chain } from './resolve.js';
import { FieldMatrix } from './FieldMatrix.jsx';
import { FieldPreview } from './FieldPreview.jsx';
import { RoleFields } from './RoleFields.jsx';

export const settings = { group: 'workflow', label: 'Fields', order: 30, perm: 'admin.workflow' };

const TEAMS = ['ENG', 'DSN', 'SUP', 'OPS'].map((k) => ({ id: k, label: k }));
const TYPES = SEEDS.adminConfig.issueTypes.map((x) => ({ id: x.id, label: x.name }));
const LANGS = ['en', 'es', 'fr'].map((l) => ({ id: l, label: l }));

export default function AdminFieldsPage() {
  const t = useT();
  const d = useDraftState({});
  const [tab, setTab] = useState('matrix');
  const [sc, setSc] = useState({ layer: 'workspace', team: 'ENG', type: 'bug', lang: 'en', role: 'developer' });
  const keys = useMemo(() => chain(sc.layer, sc.team, sc.type).map(([n, k]) => [{ ws: 'Workspace', team: 'Team', type: 'Type', tt: 'Team + type' }[k.split(':')[0]] || n, k]), [sc.layer, sc.team, sc.type]);
  const put = (id, p) => d.set((c) => ({ ...c, [keys.at(-1)[1]]: { ...c[keys.at(-1)[1]], [id]: { ...c[keys.at(-1)[1]]?.[id], ...p } } }));
  const reset = (id) => d.set((c) => ({ ...c, [keys.at(-1)[1]]: Object.fromEntries(Object.entries(c[keys.at(-1)[1]] || {}).filter(([k]) => k !== id)) }));
  const S = (k) => (v) => setSc({ ...sc, [k]: v });
  const tabs = [{ id: 'matrix', label: `${t.term('issue')} fields` }, { id: 'role', label: 'Role fields' }];
  const toolbar = (
    <>
      <Select aria-label="Layer" options={LAYERS} value={sc.layer} onChange={S('layer')} />
      {sc.layer !== 'workspace' && sc.layer !== 'type' && <Select aria-label="Team" options={TEAMS} value={sc.team} onChange={S('team')} />}
      {sc.layer.includes('type') && <Select aria-label="Issue type" options={TYPES} value={sc.type} onChange={S('type')} />}
      <Select aria-label="Label language" options={LANGS} value={sc.lang} onChange={S('lang')} />
      <Tabs label="Field sections" tabs={tabs} value={tab} onChange={setTab} />
    </>
  );
  return (
    <MatrixEditorPage title="Fields" description="Layered configuration. Field definitions apply immediately; this matrix is a draft." toolbar={toolbar}
      dirty={d.dirty} changes={d.changes} before={d.before} after={d.after} onPublish={d.publish} onDiscard={d.discard}>
      <TabPanel id="matrix" value={tab}>
        <SplitPane side={<FieldPreview cfg={d.value} keys={keys} role={sc.role} setRole={S('role')} />}>
          <FieldMatrix cfg={d.value} keys={keys} lang={sc.lang} put={put} reset={reset} />
        </SplitPane>
      </TabPanel>
      <TabPanel id="role" value={tab}><RoleFields /></TabPanel>
    </MatrixEditorPage>
  );
}
