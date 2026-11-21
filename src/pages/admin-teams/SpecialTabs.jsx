import { useSelector } from 'react-redux';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { sel } from '../../store/selectors.js';
import { SEEDS } from '../../data/seeds/index.js';

export function MembersTab({ team }) {
  const rows = useSelector(sel.members.selectAll).filter((m) => m.teamIds?.includes(team.id)).map((m, i) => ({ ...m, teamRole: i === 0 ? 'owner' : 'member' }));
  return (
    <DataTable autoHeight label="Team members" rows={rows} rowHeight={40} columns={[
      { id: 'name', header: 'Member', width: 240, render: (r) => <span><Avatar name={r.name} /> {r.name}</span> },
      { id: 'teamRole', header: 'Team role', width: 120, render: (r) => <Chip>{r.teamRole}</Chip> },
      { id: 'role', header: 'Workspace role', width: 160 },
    ]} />
  );
}

export function WorkflowTab() {
  const wfs = SEEDS.adminConfig.workflows.map((w) => ({ id: w.id, label: w.name }));
  const noop = () => {};
  return (
    <SectionCard title="Workflow" description="Edit workflows under Workflows; binding here is immediate.">
      <SettingRow label="Default workflow" source="overridden"><Select options={wfs} value="software" onChange={noop} /></SettingRow>
      <SettingRow label="Transition mode" from="Workflow"><Select options={[{ id: 'strict', label: 'Strict' }, { id: 'free', label: 'Free' }]} value="strict" onChange={noop} /></SettingRow>
      <SettingRow label="Duplicate behaviour" from="Workspace"><Select options={[{ id: 'cancel', label: 'Move to Duplicate' }, { id: 'link', label: 'Only link' }]} value="cancel" onChange={noop} /></SettingRow>
    </SectionCard>
  );
}
