import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';

const RANGES = [{ id: '', label: 'Widget default' }, { id: '7d', label: 'Last 7 days' }, { id: '30d', label: 'Last 30 days' }, { id: '90d', label: 'Last 90 days' }];
const opts = (all, list) => [{ id: '', label: all }, ...list];

/** Global filters bar: applied to every widget that supports them. */
export function GlobalFilters({ value, onChange, refs, customers }) {
  const sel = (key, label, all, list) => <Select style={{ width: 160 }} aria-label={label} options={opts(all, list)} value={value[key] || ''} onChange={(v) => onChange({ ...value, [key]: v || undefined })} />;
  return (
    <div role="group" aria-label="Global filters" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      {sel('teamId', 'Team', 'All teams', refs.teams.map((x) => ({ id: x.id, label: x.name })))}
      {sel('projectId', 'Project', 'All projects', refs.projects.map((x) => ({ id: x.id, label: x.name })))}
      {sel('assigneeId', 'Assignee', 'Anyone', refs.allMembers.map((x) => ({ id: x.id, label: x.name })))}
      {sel('customerId', 'Customer', 'All customers', customers.map((x) => ({ id: x.id, label: x.name })))}
      {sel('labelId', 'Label', 'All labels', refs.labels.map((x) => ({ id: x.id, label: x.name })))}
      <Select style={{ width: 160 }} aria-label="Date range" options={RANGES} value={value.range || ''} onChange={(v) => onChange({ ...value, range: v || undefined })} />
      {Object.values(value).some(Boolean) && <Button size="sm" variant="ghost" onClick={() => onChange({})}>Clear</Button>}
    </div>
  );
}
