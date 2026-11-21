import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { ColorSwatchPicker } from '../../ui-kit/ColorSwatchPicker/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';

const ICONS = ['flag', 'book', 'check', 'warning', 'inbox', 'bolt', 'search', 'cycle'].map((i) => ({ id: i, label: i }));

export function TypeList({ types, setTypes, edit, setEdit }) {
  const save = () => {
    const rec = { ...edit, id: edit.id || edit.name.toLowerCase().replace(/\W+/g, '-') };
    setTypes((ts) => (ts.some((x) => x.id === edit.id) ? ts.map((x) => (x.id === edit.id ? rec : x)) : [...ts, rec]));
    setEdit(null);
  };
  const patch = (p) => setEdit({ ...edit, ...p });
  return (
    <>
      <DataTable autoHeight label="Issue types" rows={types} rowHeight={40} onRowOpen={setEdit}
        columns={[
          { id: 'name', header: 'Type', width: 220, render: (r) => <span><Icon name={r.icon} size={14} style={{ color: r.color }} /> {r.name}</span> },
          { id: 'plural', header: 'Plural', width: 160 },
          { id: 'level', header: 'Level', width: 80 },
          { id: 'teams', header: 'Enabled in', width: 240, render: (r) => r.teams.map((k) => <Chip key={k}>{k}</Chip>) },
          { id: 'workflow', header: 'Workflow', width: 160 },
        ]} />
      <Dialog open={!!edit} onClose={() => setEdit(null)} title={edit?.name || 'New type'} footer={<><Button onClick={() => setEdit(null)}>Cancel</Button><Button variant="primary" disabled={!edit?.name} onClick={save}>Save</Button></>}>
        {edit && <>
          <FormField label="Name" required><Input value={edit.name} onChange={(e) => patch({ name: e.target.value })} /></FormField>
          <FormField label="Plural"><Input value={edit.plural} onChange={(e) => patch({ plural: e.target.value })} /></FormField>
          <FormField label="Icon"><Select options={ICONS} value={edit.icon} onChange={(icon) => patch({ icon })} /></FormField>
          <FormField label="Colour"><ColorSwatchPicker label="Type colour" value={edit.color} onChange={(color) => patch({ color })} /></FormField>
        </>}
      </Dialog>
    </>
  );
}
