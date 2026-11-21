import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Picker } from '../../ui-kit/Picker/index.jsx';
import { DECLINE_REASONS } from './model.js';
import { useRefs } from '../../store/useRefs.js';

const opts = (list, none) => [...(none ? [{ id: '', label: none }] : []), ...list.map((x) => ({ id: x.id, label: x.name || x.label }))];
const PRIO = [{ id: '1', label: 'Urgent' }, { id: '2', label: 'High' }, { id: '3', label: 'Medium' }, { id: '4', label: 'Low' }, { id: '0', label: 'No priority' }];

export function AcceptDialog({ issue, onClose, onSubmit }) {
  const [v, setV] = useState({ teamId: issue.teamId, typeId: issue.typeId, priority: issue.priority, assigneeId: '', projectId: '', labelIds: issue.labelIds || [] });
  const refs = useRefs(v.teamId);
  const set = (k) => (x) => setV((p) => ({ ...p, [k]: x }));
  return (
    <Dialog open onClose={onClose} title={`Accept ${issue.key}`} description="Moves to the team's default start status." footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={() => onSubmit(v).then((ok) => ok && onClose())}>Accept</Button></>}>
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr' }}>
        <FormField label="Team"><Select value={v.teamId} onChange={set('teamId')} options={opts(refs.teams)} /></FormField>
        <FormField label="Type"><Select value={v.typeId} onChange={set('typeId')} options={opts(refs.types)} /></FormField>
        <FormField label="Priority"><Select value={String(v.priority)} onChange={(x) => set('priority')(Number(x))} options={PRIO} /></FormField>
        <FormField label="Assignee"><Select value={v.assigneeId} onChange={set('assigneeId')} options={opts(refs.members, 'Unassigned')} /></FormField>
        <FormField label="Project"><Select value={v.projectId} onChange={set('projectId')} options={opts(refs.projects, 'No project')} /></FormField>
        <FormField label="Labels"><Picker multi value={v.labelIds} onChange={set('labelIds')} options={opts(refs.labels)} trigger={<Button>{v.labelIds.length ? `${v.labelIds.length} labels` : 'Add labels'}</Button>} /></FormField>
      </div>
    </Dialog>
  );
}

export function DeclineDialog({ issue, onClose, onSubmit }) {
  const [v, setV] = useState({ reason: '', note: '', notify: true });
  return (
    <Dialog open onClose={onClose} title={`Decline ${issue.key}`} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="danger" disabled={!v.reason} onClick={() => onSubmit(v).then((ok) => ok && onClose())}>Decline</Button></>}>
      <div style={{ display: 'grid', gap: 12 }}>
        <FormField label="Reason" required><Select value={v.reason} onChange={(x) => setV({ ...v, reason: x })} options={[{ id: '', label: 'Choose a reason…' }, ...DECLINE_REASONS]} /></FormField>
        <FormField label="Note to requester"><Textarea value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} /></FormField>
        <Switch checked={v.notify} onChange={(x) => setV({ ...v, notify: x })} label="Notify the requester (external comment)" />
      </div>
    </Dialog>
  );
}
