import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';

/** Project settings: progress basis, update reminder rule (off by default), customer visibility. */
export function SettingsTab({ p, edit, patch, members = [] }) {
  const people = members.filter((m) => (p.memberIds || []).includes(m.id) || m.id === p.leadId);
  const others = members.filter((m) => m.type === 'staff' && !people.some((x) => x.id === m.id));
  const makeLead = (id) => patch({ leadId: id, memberIds: [...new Set([...(p.memberIds || []), id])] });
  const setRole = (id, role) => { if (role === 'lead') makeLead(id); };
  const remove = (id) => patch({ memberIds: p.memberIds.filter((x) => x !== id) });
  return (
    <Stack dir="col" gap="5" align="stretch">
      {!edit && <Banner tone="info">You can view these settings but not change them.</Banner>}
      <SectionCard title="Project roles" description="A project has one lead and any number of members. Roles are for notifications and ownership; they do not grant access.">
        {people.map((m) => (
          <SettingRow key={m.id} label={m.name} hint={m.email}>
            <Select aria-label={`Role of ${m.name}`} disabled={!edit} value={m.id === p.leadId ? 'lead' : 'member'} onChange={(v) => setRole(m.id, v)} options={[{ id: 'lead', label: 'Lead' }, { id: 'member', label: 'Member' }]} />
            {edit && m.id !== p.leadId && <Button size="sm" onClick={() => remove(m.id)}>Remove {m.name}</Button>}
          </SettingRow>
        ))}
        {edit && others.length > 0 && <SettingRow label="Add a member"><Select aria-label="Add a member" value="" onChange={(v) => v && patch({ memberIds: [...(p.memberIds || []), v] })} options={[{ id: '', label: 'Choose a person…' }, ...others.map((m) => ({ id: m.id, label: m.name }))]} /></SettingRow>}
      </SectionCard>
      <SectionCard title="Progress">
        <SettingRow label="Progress basis" hint="Scope-change aware">
          <Select aria-label="Progress basis" disabled={!edit} value={p.basis || 'count'} onChange={(v) => patch({ basis: v })} options={[{ id: 'count', label: 'Issue count' }, { id: 'estimate', label: 'Estimate-weighted' }]} />
        </SettingRow>
        <SettingRow label="Auto-suggest health" hint="From progress vs dates"><Switch label="Enabled" disabled={!edit} checked={p.autoHealth} onChange={(v) => patch({ autoHealth: v })} /></SettingRow>
      </SectionCard>
      <SectionCard title="Updates">
        <SettingRow label="Update reminder" hint="Recurring reminder to post a project update. Off by default."><Switch label="Remind weekly" disabled={!edit} checked={!!p.reminder} onChange={(v) => patch({ reminder: v })} /></SettingRow>
      </SectionCard>
      <SectionCard title="Visibility">
        <SettingRow label="Visible to customers" hint="Linked organisations see this project on their roadmap."><Switch label="Customer visible" disabled={!edit} checked={p.customerVisible} onChange={(v) => patch({ customerVisible: v })} /></SettingRow>
      </SectionCard>
    </Stack>
  );
}
