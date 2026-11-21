import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { ColorSwatchPicker } from '../../ui-kit/ColorSwatchPicker/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'workspace', label: 'Labels, components, versions', order: 40, perm: 'admin.settings' };

const SEED = {
  label: [['Bug', '#e5484d', 212], ['Feature', '#3e63dd', 180], ['Tech debt', '#f76b15', 64], ['Customer', '#12a594', 41]],
  component: [['API', '#3e63dd', 300], ['Web app', '#8e4ec6', 260], ['Billing', '#30a46c', 33]],
  version: [['2.4.0', '#8b8fa3', 90], ['2.5.0', '#3e63dd', 40], ['3.0.0-beta', '#f5d90a', 12]],
};
const init = () => Object.fromEntries(Object.entries(SEED).map(([k, v]) => [k, v.map(([name, color, count], i) => ({ id: `${k}${i}`, name, color, count, archived: false }))]));

export default function AdminLabelsComponentsVersionsPage() {
  const t = useT();
  const [data, setData] = usePersistentState('admin-labels-components-versions.data', init);
  const [tab, setTab] = useState('label');
  const [name, setName] = useState('');
  const tabs = ['label', 'component', 'version'].map((k) => ({ id: k, label: t.term(k, true), count: data[k].length }));
  const upd = (k, id, p) => setData((d) => ({ ...d, [k]: d[k].map((r) => (r.id === id ? { ...r, ...p } : r)) }));
  const add = () => { if (name) { setData((d) => ({ ...d, [tab]: [...d[tab], { id: `${tab}${Date.now()}`, name, color: '#8b8fa3', count: 0, archived: false }] })); setName(''); } };
  return (
    <ListPage title={`${t.term('label', true)}, ${t.term('component', true).toLowerCase()}, ${t.term('version', true).toLowerCase()}`} toolbar={<Tabs label="Entity kind" tabs={tabs} value={tab} onChange={setTab} />}
      actions={<><Input aria-label="New name" placeholder="New name" value={name} onChange={(e) => setName(e.target.value)} /><Button variant="primary" icon="plus" onClick={add}>Add</Button></>}>
      {['label', 'component', 'version'].map((k) => (
        <TabPanel key={k} id={k} value={tab}>
          <DataTable autoHeight label={k} rows={data[k]} rowHeight={40} columns={[
            { id: 'name', header: 'Name', width: 240, render: (r) => <Input aria-label="Name" value={r.name} onChange={(e) => upd(k, r.id, { name: e.target.value })} /> },
            { id: 'color', header: 'Colour', width: 260, render: (r) => <ColorSwatchPicker label={`${r.name} colour`} value={r.color} onChange={(color) => upd(k, r.id, { color })} /> },
            { id: 'count', header: `${t.term('issue', true)}`, width: 100 },
            { id: 'st', header: 'State', width: 120, render: (r) => (r.archived ? <Chip tone="warning">Archived</Chip> : <Chip tone="success">Active</Chip>) },
            { id: 'a', header: '', width: 60, render: (r) => <IconButton label={`${r.archived ? 'Restore' : 'Archive'} ${r.name}`} icon={r.archived ? 'undo' : 'trash'} onClick={() => upd(k, r.id, { archived: !r.archived })} /> },
          ]} />
        </TabPanel>
      ))}
    </ListPage>
  );
}
