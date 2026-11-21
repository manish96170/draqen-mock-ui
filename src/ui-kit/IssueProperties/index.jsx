import { PropertyRow } from '../PropertyRow/index.jsx';
import { StatusPicker, PriorityPicker, AssigneePicker, LabelPicker } from '../IssueFields/index.jsx';
import { Picker } from '../Picker/index.jsx';
import { Button } from '../Button/index.jsx';
import { DatePicker } from '../DatePicker/index.jsx';

const name = (list, id, none) => list.find((x) => x.id === id)?.name || none;

/** Details sidebar rows for one issue; store-free (data in, patch out). `terms` renames row labels. */
export function IssueProperties({ issue, statuses, members, labels, projects = [], cycles = [], onChange, terms = {}, readOnly }) {
  const L = (k, d) => terms[k] || d;
  const pick = (opts, v, key, none = 'None') => opts.length ? (
    <Picker label={key} options={[{ id: '', label: none }, ...opts.map((o) => ({ id: o.id, label: o.name }))]} value={v || ''} onChange={(x) => onChange({ [key]: x || null })}
      trigger={<Button variant="ghost" disabled={readOnly}>{name(opts, v, none)}</Button>} />
  ) : null;
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <PropertyRow label={L('status', 'Status')}><StatusPicker statuses={statuses} value={issue.statusId} onChange={(v) => onChange({ statusId: v })} /></PropertyRow>
      <PropertyRow label={L('priority', 'Priority')}><PriorityPicker value={issue.priority} onChange={(v) => onChange({ priority: v })} /></PropertyRow>
      <PropertyRow label="Assignee"><AssigneePicker members={members} value={issue.assigneeId} onChange={(v) => onChange({ assigneeId: v })} /></PropertyRow>
      <PropertyRow label={L('label', 'Labels')}><LabelPicker labels={labels} value={issue.labelIds} onChange={(v) => onChange({ labelIds: v })} /></PropertyRow>
      <PropertyRow label={L('project', 'Project')}>{pick(projects, issue.projectId, 'projectId')}</PropertyRow>
      <PropertyRow label={L('cycle', 'Cycle')}>{pick(cycles, issue.cycleId, 'cycleId')}</PropertyRow>
      <PropertyRow label="Due date"><DatePicker value={issue.dueDate} onChange={(v) => onChange({ dueDate: v })} /></PropertyRow>
      <PropertyRow label="Estimate" readOnly><span>{issue.estimate ?? '—'}</span></PropertyRow>
    </div>
  );
}
