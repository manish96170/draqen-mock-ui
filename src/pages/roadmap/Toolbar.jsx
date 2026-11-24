import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { PRIORITIES } from '../../ui-kit/PriorityIcon/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { getProjectStatuses } from '../../store/structure.js';

export const GROUPS = [['none', 'No grouping'], ['team', 'Group: team'], ['lead', 'Group: lead'], ['status', 'Group: status']];

export function Toolbar({ plan, labels, filter, setFilter, groupBy, setGroupBy, zoom, setZoom, onShare, onCsv }) {
  const fields = [
    { id: 'team', label: 'Team', options: plan.teams.map((t) => ({ id: t.id, label: t.name })) },
    { id: 'lead', label: 'Lead', options: plan.members.map((m) => ({ id: m.id, label: m.name })) },
    { id: 'label', label: 'Label', options: labels.map((l) => ({ id: l.id, label: l.name })) },
    { id: 'status', label: 'Status', options: getProjectStatuses().map((s) => ({ id: s.id, label: s.name })) },
    { id: 'priority', label: 'Priority', options: PRIORITIES.map((p, i) => ({ id: String(i), label: p })) },
  ];
  return (
    <>
      <FilterBuilder fields={fields} value={filter} onChange={setFilter} />
      <Stack grow />
      <Select aria-label="Group by" value={groupBy} onChange={setGroupBy} options={GROUPS.map(([id, label]) => ({ id, label }))} />
      <Select aria-label="Zoom" value={zoom} onChange={setZoom} options={[{ id: 'month', label: 'Month' }, { id: 'quarter', label: 'Quarter' }, { id: 'year', label: 'Year' }]} />
      <Menu label="Export" trigger={<Button size="sm" icon="send">Export</Button>} items={[{ id: 'csv', label: 'Export CSV', onSelect: onCsv }]} />
      <PermissionGate perm="planning.edit"><Button size="sm" icon="link" onClick={onShare}>Share</Button></PermissionGate>
    </>
  );
}
