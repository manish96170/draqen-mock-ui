import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { useStructure, nextId } from '../../store/structure.js';
import { ISSUE_TYPES } from '../../data/seed/workflow.js';

export const settings = { group: 'Issues', label: 'Issue templates', order: 60, perm: 'admin.settings' };

const BLANK = { id: '', name: '', type: 'Task', scope: 'workspace', team: '', body: '', isDefault: false };

export default function AdminTemplatesPage() {
  const { s, patch } = useStructure();
  const [edit, setEdit] = useState(null);
  const rows = s.issueTemplates.filter((x) => !x.archived);
  const put = (list) => patch({ issueTemplates: list });
  const save = () => {
    const t = { ...edit, id: edit.id || nextId('it', s.issueTemplates), updated: '2026-11-24', owner: 'You', archived: false };
    const others = s.issueTemplates.filter((x) => x.id !== t.id).map((x) => (t.isDefault && x.type === t.type && x.scope === t.scope ? { ...x, isDefault: false } : x));
    put(s.issueTemplates.some((x) => x.id === t.id) ? s.issueTemplates.map((x) => (x.id === t.id ? t : (t.isDefault && x.type === t.type && x.scope === t.scope ? { ...x, isDefault: false } : x))) : [...others, t]);
    setEdit(null);
  };
  const setDefault = (r) => put(s.issueTemplates.map((x) => (x.type === r.type && x.scope === r.scope ? { ...x, isDefault: x.id === r.id } : x)));
  const dup = (r) => put([...s.issueTemplates, { ...r, id: nextId('it', s.issueTemplates), name: `${r.name} (copy)`, isDefault: false }]);
  const move = (r, d) => { const i = s.issueTemplates.findIndex((x) => x.id === r.id); const j = i + d; if (j < 0 || j >= s.issueTemplates.length) return; const a = [...s.issueTemplates]; [a[i], a[j]] = [a[j], a[i]]; put(a); };
  return (
    <ListPage title="Issue templates" subtitle={<span className="dq-tabular">{rows.length}</span>} actions={<Button variant="primary" icon="plus" onClick={() => setEdit(BLANK)}>New template</Button>}
      banner={<Banner tone="info">A template is prefilled content for one new issue. A whole team or workspace configuration is a Blueprint (Administration, Blueprints). Personal templates are not listed.</Banner>}>
      <DataTable autoHeight label="Issue templates" rows={rows} rowHeight={44} columns={[
        { id: 'name', header: 'Name', width: 220, render: (r) => <Button variant="ghost" onClick={() => setEdit(r)}>{r.name}</Button> },
        { id: 'type', header: 'Type', width: 140 },
        { id: 'scope', header: 'Scope', width: 140, render: (r) => (r.scope === 'team' ? `Team ${r.team}` : 'Workspace') },
        { id: 'isDefault', header: 'Default for type', width: 140, render: (r) => (r.isDefault ? <Chip tone="accent">Default</Chip> : '—') },
        { id: 'updated', header: 'Updated', width: 110 }, { id: 'owner', header: 'Owner', width: 140 },
        { id: 'act', header: '', width: 360, render: (r) => <Stack gap="2"><Button size="sm" onClick={() => dup(r)}>Duplicate</Button><Button size="sm" disabled={r.isDefault} onClick={() => setDefault(r)}>Set as default</Button>
          <Button size="sm" aria-label={`Move ${r.name} up`} onClick={() => move(r, -1)}>Up</Button><Button size="sm" aria-label={`Move ${r.name} down`} onClick={() => move(r, 1)}>Down</Button>
          <Button size="sm" onClick={() => put(s.issueTemplates.map((x) => (x.id === r.id ? { ...x, archived: true } : x)))}>Archive</Button></Stack> },
      ]} />
      <Dialog open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit template' : 'New template'} footer={<><Button onClick={() => setEdit(null)}>Cancel</Button><Button variant="primary" disabled={!edit?.name?.trim()} onClick={save}>Save template</Button></>}>
        {edit && <Stack dir="col" align="stretch" gap="5">
          <FormField label="Name" required><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></FormField>
          <FormField label="Issue type"><Select value={edit.type} onChange={(v) => setEdit({ ...edit, type: v })} options={ISSUE_TYPES.map((t) => ({ id: t.name, label: t.name }))} /></FormField>
          <FormField label="Scope"><Select value={edit.scope} onChange={(v) => setEdit({ ...edit, scope: v, team: v === 'team' ? edit.team || 'ENG' : '' })} options={[{ id: 'workspace', label: 'Workspace' }, { id: 'team', label: 'Team' }]} /></FormField>
          <FormField label="Description"><Textarea rows={4} value={edit.body} onChange={(e) => setEdit({ ...edit, body: e.target.value })} /></FormField>
        </Stack>}
      </Dialog>
    </ListPage>
  );
}
