import { useSelector } from 'react-redux';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { StatusPicker, PriorityPicker, AssigneePicker, LabelPicker } from '../../ui-kit/IssueFields/index.jsx';
import { HealthPicker } from '../../ui-kit/HealthChip/index.jsx';
import { DatePicker } from '../../ui-kit/DatePicker/index.jsx';
import { Picker } from '../../ui-kit/Picker/index.jsx';
import { AvatarStack, Avatar } from '../../ui-kit/Avatar/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { PROJECT_STATUSES } from '../../store/planning.js';
import { sel } from '../../store/selectors.js';
import { useT } from '../../i18n/index.jsx';

/** Properties sidebar: status/health/priority/lead/dates/labels, members and role-field defaults (inherited by new issues). */
export function ProjectSidebar({ p, members, teams, edit, patch }) {
  const t = useT();
  const labels = useSelector(sel.labels.selectAll);
  const people = members.filter((m) => p.memberIds.includes(m.id));
  const off = !edit;
  return (
    <div>
      <PropertyRow label={t.term('status')} readOnly={off}><StatusPicker statuses={PROJECT_STATUSES} value={p.status} onChange={(v) => edit && patch({ status: v })} /></PropertyRow>
      <PropertyRow label="Health" readOnly={off}><HealthPicker value={p.health} disabled={off} onChange={(v) => patch({ health: v })} /></PropertyRow>
      <PropertyRow label={t.term('priority')} readOnly={off}><PriorityPicker value={p.priority} onChange={(v) => edit && patch({ priority: v })} /></PropertyRow>
      <PropertyRow label="Lead" readOnly={off}><AssigneePicker members={members} value={p.leadId} noneLabel="No lead" onChange={(v) => edit && patch({ leadId: v })} /></PropertyRow>
      <PropertyRow label="Start" readOnly={off}><DatePicker value={p.startDate} onChange={(v) => edit && v && patch({ startDate: v })} trigger={<Button variant="ghost" size="sm" icon="calendar" disabled={off}>{p.startDate}</Button>} /></PropertyRow>
      <PropertyRow label="Target" readOnly={off}><DatePicker value={p.targetDate} onChange={(v) => edit && v && patch({ targetDate: v })} trigger={<Button variant="ghost" size="sm" icon="calendar" disabled={off}>{p.targetDate}</Button>} /></PropertyRow>
      <PropertyRow label={t.term('team', true)}>{p.teamIds.map((x) => <Chip key={x}>{teams.find((tm) => tm.id === x)?.name}</Chip>)}</PropertyRow>
      <PropertyRow label={t.term('label', true)} readOnly={off}><LabelPicker labels={labels} value={p.labelIds} onChange={(v) => edit && patch({ labelIds: v })} /></PropertyRow>
      <PropertyRow label="Members" readOnly={off}>
        <Picker multi label="Members" options={members.map((m) => ({ id: m.id, label: m.name, leading: <Avatar id={m.id} name={m.name} size={16} /> }))} value={p.memberIds} onChange={(v) => edit && patch({ memberIds: v })}
          trigger={<Button variant="ghost" size="sm"><AvatarStack people={people} max={4} /> {people.length}</Button>} />
      </PropertyRow>
      <h3 className="dq-sr-only">Role field defaults</h3>
      {Object.entries(p.roleDefaults).map(([role, id]) => (
        <PropertyRow key={role} label={`${role} (default)`} readOnly={off}><AssigneePicker members={members} value={id} onChange={(v) => edit && patch({ roleDefaults: { ...p.roleDefaults, [role]: v } })} /></PropertyRow>
      ))}
    </div>
  );
}
