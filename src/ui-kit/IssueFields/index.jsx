import { Picker } from '../Picker/index.jsx';
import { Button } from '../Button/index.jsx';
import { StatusIcon } from '../StatusIcon/index.jsx';
import { PriorityIcon, PRIORITIES } from '../PriorityIcon/index.jsx';
import { Avatar } from '../Avatar/index.jsx';

/** Domain pickers composed from Picker; store-free (options passed in). `bare` = compact trigger for rows. */
export function StatusPicker({ statuses, value, onChange, bare, open, onOpenChange }) {
  const cur = statuses.find((s) => s.id === value);
  const options = statuses.map((s) => ({ id: s.id, label: s.name, leading: <StatusIcon category={s.category} color={s.color} /> }));
  return (
    <Picker label="Status" placeholder="Set status…" options={options} value={value} onChange={onChange} open={open} onOpenChange={onOpenChange}
      trigger={<Button variant="ghost" size={bare ? 'sm' : 'md'} aria-label={`Status: ${cur?.name || ''}`}><StatusIcon category={cur?.category} color={cur?.color} />{!bare && cur?.name}</Button>} />
  );
}

export function PriorityPicker({ value, onChange, bare, open, onOpenChange }) {
  const options = [1, 2, 3, 4, 0].map((l) => ({ id: String(l), label: PRIORITIES[l], leading: <PriorityIcon level={l} /> }));
  return (
    <Picker label="Priority" placeholder="Set priority…" options={options} value={String(value)} onChange={(v) => onChange(Number(v))} open={open} onOpenChange={onOpenChange}
      trigger={<Button variant="ghost" size={bare ? 'sm' : 'md'} aria-label={`Priority: ${PRIORITIES[value]}`}><PriorityIcon level={value} />{!bare && PRIORITIES[value]}</Button>} />
  );
}

export function AssigneePicker({ members, value, onChange, bare, open, onOpenChange, noneLabel = 'Unassigned' }) {
  const cur = members.find((m) => m.id === value);
  const options = [{ id: '', label: noneLabel, leading: <Avatar size={16} /> }, ...members.map((m) => ({ id: m.id, label: m.name, leading: <Avatar id={m.id} name={m.name} size={16} /> }))];
  return (
    <Picker label="Assignee" placeholder="Assign to…" options={options} value={value || ''} onChange={(v) => onChange(v || null)} open={open} onOpenChange={onOpenChange}
      trigger={<Button variant="ghost" size={bare ? 'sm' : 'md'} aria-label={`Assignee: ${cur?.name || noneLabel}`}><Avatar id={cur?.id} name={cur?.name} size={16} />{!bare && (cur?.name || noneLabel)}</Button>} />
  );
}

export function LabelPicker({ labels, value = [], onChange, open, onOpenChange, addLabel = 'Add label' }) {
  const shown = labels.filter((l) => value.includes(l.id));
  return (
    <Picker multi label="Labels" placeholder="Filter labels…" options={labels.map((l) => ({ id: l.id, label: l.name, leading: <span style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} /> }))}
      value={value} onChange={onChange} open={open} onOpenChange={onOpenChange}
      trigger={<Button variant="ghost" size="sm" icon="tag">{shown.length ? shown.map((l) => l.name).join(', ') : addLabel}</Button>} />
  );
}
