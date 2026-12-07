import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';

const LABELS = { parent: 'Parent issue' };
const o = (...a) => a.map((x) => ({ id: x, label: LABELS[x] || x[0].toUpperCase() + x.slice(1) }));
const COLS = ['key', 'title', 'status', 'assignee', 'priority'];

export function DisplayOptions({ display, onChange, readOnly, multiTeam }) {
  const set = (p) => onChange({ ...display, ...p });
  const sel = (id, label, opts) => (
    <FormField label={label}><Select disabled={readOnly} options={opts} value={display[id]} onChange={(v) => set({ [id]: v })} /></FormField>
  );
  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 360 }}>
      {sel('layout', 'Layout', o('list', 'table', 'board', 'timeline', 'graph'))}
      {sel('groupBy', 'Grouping', o('none', 'status', 'assignee', 'priority', 'project', 'type', ...(display.layout === 'board' ? ['parent'] : []), ...(multiTeam ? ['team'] : [])))}
      {sel('subGroupBy', 'Sub-grouping', o('none', 'status', 'assignee', 'priority'))}
      {sel('sort', 'Sorting', o('updatedAt', 'createdAt', 'priority', 'title', 'key'))}
      {sel('density', 'Density', o('compact', 'comfortable'))}
      <Switch label="Show sub-issues" checked={display.showSub} disabled={readOnly} onChange={(v) => set({ showSub: v })} />
      <fieldset style={{ border: 0, padding: 0, display: 'grid', gap: 6 }}><legend>Columns</legend>
        {COLS.map((c) => <Checkbox key={c} label={c} disabled={readOnly} checked={display.columns.includes(c)} onChange={(v) => set({ columns: v ? [...display.columns, c] : display.columns.filter((x) => x !== c) })} />)}
      </fieldset>
    </div>
  );
}
