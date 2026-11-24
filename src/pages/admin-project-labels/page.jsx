import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { ColorSwatchPicker } from '../../ui-kit/ColorSwatchPicker/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { useStructure, nextId } from '../../store/structure.js';
import { usePlanning } from '../../store/planning.js';

export const settings = { group: 'Projects', label: 'Project labels', order: 10, perm: 'admin.settings' };

export default function AdminProjectLabelsPage() {
  const { s, patch } = useStructure();
  const plan = usePlanning();
  const [edit, setEdit] = useState(null);
  const [merge, setMerge] = useState(null);
  const [into, setInto] = useState('');
  const live = s.projectLabels.filter((l) => !l.archived);
  const count = (id) => plan.projects.filter((p) => (p.projectLabelIds || []).includes(id)).length;
  const save = () => { const l = { ...edit, id: edit.id || nextId('pl', s.projectLabels), archived: false }; patch({ projectLabels: s.projectLabels.some((x) => x.id === l.id) ? s.projectLabels.map((x) => (x.id === l.id ? l : x)) : [...s.projectLabels, l] }); setEdit(null); };
  const doMerge = () => { patch({ projectLabels: s.projectLabels.map((l) => (l.id === merge.id ? { ...l, archived: true } : l)) }); setMerge(null); };
  return (
    <ListPage title="Project labels" subtitle={<span className="dq-tabular">{live.length}</span>} actions={<Button variant="primary" icon="plus" onClick={() => setEdit({ id: '', name: '', color: '#6D86CD' })}>New project label</Button>}
      banner={<Banner tone="info">Project labels are separate from issue labels and have no groups. Rename, recolour, merge or archive.</Banner>}>
      <DataTable autoHeight label="Project labels" rows={live} rowHeight={44} columns={[
        { id: 'name', header: 'Label', width: 240, render: (l) => <Chip><span aria-hidden="true" style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 4, background: l.color, marginRight: 6 }} />{l.name}</Chip> },
        { id: 'count', header: 'Projects', width: 100, render: (l) => count(l.id) },
        { id: 'act', header: '', width: 280, render: (l) => <Stack gap="2"><Button size="sm" onClick={() => setEdit(l)}>Rename or recolour</Button><Button size="sm" disabled={live.length < 2} onClick={() => { setMerge(l); setInto(live.find((x) => x.id !== l.id)?.id || ''); }}>Merge</Button>
          <Button size="sm" onClick={() => patch({ projectLabels: s.projectLabels.map((x) => (x.id === l.id ? { ...x, archived: true } : x)) })}>Archive</Button></Stack> },
      ]} />
      <Dialog open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit project label' : 'New project label'} footer={<><Button onClick={() => setEdit(null)}>Cancel</Button><Button variant="primary" disabled={!edit?.name?.trim()} onClick={save}>Save</Button></>}>
        {edit && <Stack dir="col" align="stretch" gap="5"><FormField label="Name" required><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></FormField>
          <FormField label="Colour"><ColorSwatchPicker label="Label colour" value={edit.color} onChange={(c) => setEdit({ ...edit, color: c })} /></FormField></Stack>}
      </Dialog>
      <Dialog open={!!merge} onClose={() => setMerge(null)} title="Merge project label" footer={<><Button onClick={() => setMerge(null)}>Cancel</Button><Button variant="primary" onClick={doMerge}>Merge</Button></>}>
        {merge && <FormField label={`Merge "${merge.name}" into`}><Select value={into} onChange={setInto} options={live.filter((l) => l.id !== merge.id).map((l) => ({ id: l.id, label: l.name }))} /></FormField>}
      </Dialog>
    </ListPage>
  );
}
