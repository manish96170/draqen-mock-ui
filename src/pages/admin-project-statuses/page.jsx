import { useState } from 'react';
import { SettingsPage } from '../../templates/index.js';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { ColorSwatchPicker } from '../../ui-kit/ColorSwatchPicker/index.jsx';
import { SortableList } from '../../ui-kit/SortableList/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { useStructure, nextId } from '../../store/structure.js';
import { usePlanning } from '../../store/planning.js';
import { PROJECT_STATUS_CATEGORIES } from '../../data/seeds/structure.js';

export const settings = { group: 'Projects', label: 'Project statuses', order: 20, perm: 'admin.settings' };

export default function AdminProjectStatusesPage() {
  const { s, patch } = useStructure();
  const plan = usePlanning();
  const [edit, setEdit] = useState(null);
  const [replace, setReplace] = useState(null);
  const [target, setTarget] = useState('');
  const used = (id) => plan.projects.filter((p) => p.status === id).length;
  const live = s.projectStatuses.filter((x) => !x.archived);
  const inCat = (c) => live.filter((x) => x.category === c);
  const save = (st) => patch({ projectStatuses: s.projectStatuses.some((x) => x.id === st.id) ? s.projectStatuses.map((x) => (x.id === st.id ? st : x)) : [...s.projectStatuses, st] });
  const setDefault = (id) => patch({ projectStatuses: s.projectStatuses.map((x) => ({ ...x, isDefault: x.id === id })) });
  const archive = (st) => {
    if (inCat(st.category).length < 2) return;
    if (used(st.id)) { setReplace(st); setTarget(live.find((x) => x.id !== st.id && x.category === st.category)?.id || ''); return; }
    patch({ projectStatuses: s.projectStatuses.map((x) => (x.id === st.id ? { ...x, archived: true } : x)) });
  };
  const doReplace = () => {
    patch({ projectStatuses: s.projectStatuses.map((x) => (x.id === replace.id ? { ...x, archived: true, isDefault: false } : x)) });
    plan.projects.filter((p) => p.status === replace.id).forEach((p) => plan.act.patch('projects', p.id, { status: target }));
    setReplace(null);
  };
  const reorder = (cat, list) => { const rest = s.projectStatuses.filter((x) => x.category !== cat || x.archived); patch({ projectStatuses: [...rest, ...list].sort((a, b) => PROJECT_STATUS_CATEGORIES.findIndex((c) => c.id === a.category) - PROJECT_STATUS_CATEGORIES.findIndex((c) => c.id === b.category)) }); };
  return (
    <SettingsPage title="Project statuses" description="Five categories in a fixed order. Inside each category you manage the statuses. Filters, counters, roadmap colours and timestamps use the category." sections={[
      { id: 'info', title: 'How it works', content: <Banner tone="info">A category must keep one active status. One status is the default for new projects. Archiving a status that projects use opens Replace status.</Banner> },
      ...PROJECT_STATUS_CATEGORIES.map((c) => ({ id: c.id, title: c.name, description: `Category ${c.id}`,
        actions: <Button size="sm" icon="plus" onClick={() => setEdit({ id: '', name: '', category: c.id, color: '#6D86CD', description: '' })}>Add status</Button>,
        content: (
          <SortableList label={`${c.name} statuses`} items={inCat(c.id)} getId={(x) => x.id} onReorder={(list) => reorder(c.id, list)} moveLabel="Reorder"
            renderItem={(x) => (
              <Stack gap="3" align="center">
                <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 6, background: x.color, display: 'inline-block' }} />
                <b>{x.name}</b><span>{x.description}</span>
                <Chip>{used(x.id)} projects</Chip>{x.isDefault && <Chip tone="accent">Default</Chip>}
                <Button size="sm" onClick={() => setEdit(x)}>Edit</Button>
                {!x.isDefault && <Button size="sm" onClick={() => setDefault(x.id)}>Make default</Button>}
                <Button size="sm" variant="danger" disabled={inCat(c.id).length < 2 || x.isDefault} onClick={() => archive(x)}>Archive</Button>
              </Stack>)} />) })),
    ]}>
      <Dialog open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit status' : 'Add status'} footer={<><Button onClick={() => setEdit(null)}>Cancel</Button><Button variant="primary" disabled={!edit?.name?.trim()} onClick={() => { save({ ...edit, id: edit.id || nextId('ps', s.projectStatuses) }); setEdit(null); }}>Save</Button></>}>
        {edit && <Stack dir="col" align="stretch" gap="5">
          <FormField label="Name" required><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></FormField>
          <FormField label="Description"><Input value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></FormField>
          <FormField label="Colour"><ColorSwatchPicker label="Status colour" value={edit.color} onChange={(c) => setEdit({ ...edit, color: c })} /></FormField>
        </Stack>}
      </Dialog>
      <Dialog open={!!replace} onClose={() => setReplace(null)} title="Replace status" footer={<><Button onClick={() => setReplace(null)}>Cancel</Button><Button variant="primary" disabled={!target} onClick={doReplace}>Replace and archive</Button></>}>
        {replace && <Stack dir="col" align="stretch" gap="4"><p>{used(replace.id)} projects use {replace.name}. Choose the status they move to.</p>
          <FormField label="Replacement"><Select value={target} onChange={setTarget} options={live.filter((x) => x.id !== replace.id).map((x) => ({ id: x.id, label: `${x.name} (${x.category})` }))} /></FormField></Stack>}
      </Dialog>
    </SettingsPage>
  );
}
