import { MatrixTable } from '../../ui-kit/MatrixTable/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const TEAMS = ['ENG', 'DSN', 'SUP', 'OPS'];
const WF = SEEDS.adminConfig.workflows.map((w) => ({ id: w.id, label: w.name }));

export function RuleMatrices({ mode, types, setTypes }) {
  const upd = (id, fn) => setTypes((ts) => ts.map((x) => (x.id === id ? fn(x) : x)));
  const flip = (list, k, v) => (v ? [...new Set([...list, k])] : list.filter((x) => x !== k));
  if (mode === 'workflow') {
    return (
      <DataTable autoHeight label="Workflow binding" rows={types} rowHeight={40}
        columns={[{ id: 'name', header: 'Type', width: 220 },
          { id: 'workflow', header: 'Workflow', width: 260, render: (r) => <Select aria-label={`${r.name} workflow`} options={WF} value={r.workflow} onChange={(w) => upd(r.id, (x) => ({ ...x, workflow: w }))} /> }]} />
    );
  }
  const rows = types.map((x) => ({ id: x.id, label: x.name }));
  const cols = (mode === 'hierarchy' ? types : TEAMS.map((k) => ({ id: k, name: k }))).map((x) => ({ id: x.id, label: x.name }));
  const key = mode === 'hierarchy' ? 'children' : 'teams';
  const value = Object.fromEntries(types.flatMap((x) => x[key].map((c) => [`${x.id}:${c}`, true])));
  return <MatrixTable label={mode === 'hierarchy' ? 'Allowed child types' : 'Types enabled per team'} rows={rows} cols={cols} value={value}
    onToggle={(r, c, v) => upd(r, (x) => ({ ...x, [key]: flip(x[key], c, v) }))} />;
}
