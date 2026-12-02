import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Checkbox } from '../../ui-kit/Checkbox/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { personalActions } from '../../store/index.js';
import { fmtDate } from '../dateparse.js';

const foot = (onClose, onOk, label, disabled) => <><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={disabled} onClick={onOk}>{label}</Button></>;

/** Custom... date (Due date, Start date). Native date input: keyboard and screen-reader friendly. */
export function DateDialog({ d, rt, onClose, issue }) {
  const [v, setV] = useState(issue?.[d.field] || '');
  return (
    <Dialog open onClose={onClose} title={d.field === 'startDate' ? 'Start date' : 'Due date'} size="sm" footer={foot(onClose, () => { rt.handlers(d.ids).set({ [d.field]: v || null }); onClose(); }, 'Save')}>
      <FormField label="Date"><Input type="date" autoFocus value={v} onChange={(e) => setV(e.target.value)} /></FormField>
    </Dialog>
  );
}
/** Remind me > Custom...: date and time, 1 minute to 1 year ahead (spec 4.11). */
export function RemindDialog({ d, rt, onClose }) {
  const [date, setDate] = useState(fmtDate(new Date(Date.now() + 86400000)));
  const [time, setTime] = useState('09:00');
  const at = date && time ? new Date(`${date}T${time}`) : null;
  const ahead = at ? at - Date.now() : 0;
  const err = at && (ahead < 60e3 ? 'Pick a time at least a minute from now.' : ahead > 366 * 86400000 ? 'Reminders can be at most a year ahead.' : '');
  return (
    <Dialog open onClose={onClose} title="Remind me" size="sm" footer={foot(onClose, () => { rt.handlers(d.ids).remind(at.toISOString()); onClose(); }, 'Set reminder', !at || !!err)}>
      <Stack dir="col" gap="3" align="stretch">
        <FormField label="Date" error={err}><Input type="date" autoFocus value={date} onChange={(e) => setDate(e.target.value)} /></FormField>
        <FormField label="Time"><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></FormField>
      </Stack>
    </Dialog>
  );
}
export function TemplateDialog({ rt, onClose, issue }) {
  const [name, setName] = useState(`${issue.title} template`);
  const [team, setTeam] = useState(false);
  const ok = () => { rt.dispatch(personalActions.addTemplate({ name: name.trim(), scope: team ? 'team' : 'personal', fields: { title: issue.title, description: issue.description, priority: issue.priority, labelIds: issue.labelIds || [], projectId: issue.projectId, estimate: issue.estimate } })); rt.toast.push({ title: 'Template created', kind: 'success' }); onClose(); };
  return (
    <Dialog open onClose={onClose} title="Create template from issue" size="sm" footer={foot(onClose, ok, 'Create template', !name.trim())}>
      <Stack dir="col" gap="3" align="stretch"><FormField label="Template name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} /></FormField>
        {rt.can('admin.workflow') && <Checkbox checked={team} onChange={setTeam} label="Share with the team (issue.template.manage)" />}</Stack>
    </Dialog>
  );
}
export function LinkDialog({ rt, onClose, issue }) {
  const [url, setUrl] = useState('https://');
  const [title, setTitle] = useState('');
  const valid = /^https?:\/\/[^\s/]+\.[^\s]+$/.test(url);
  const ok = () => { rt.update(issue.id, { links: [...(issue.links || []), { url, title: title.trim() || url }] }); onClose(); };
  return (
    <Dialog open onClose={onClose} title="Add link" size="sm" footer={foot(onClose, ok, 'Add link', !valid)}>
      <Stack dir="col" gap="3" align="stretch"><FormField label="URL" required error={url.length > 8 && !valid ? 'Enter a full http or https URL.' : ''}><Input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} /></FormField>
        <FormField label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} /></FormField></Stack>
    </Dialog>
  );
}
export function SubscribersDialog({ rt, onClose, issue, members, subscribers }) {
  const [on, setOn] = useState(subscribers || []);
  const toggle = (id) => setOn((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  return (
    <Dialog open onClose={onClose} title={`Subscribers of ${issue.key}`} size="sm" footer={foot(onClose, () => { rt.dispatch(personalActions.setSubscribers({ id: issue.id, members: on })); onClose(); }, 'Save')}>
      <Stack dir="col" gap="2" align="start">{members.map((m) => <Checkbox key={m.id} checked={on.includes(m.id)} onChange={() => toggle(m.id)} label={m.name} />)}</Stack>
    </Dialog>
  );
}
