import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { cycleIssues, cycleStats } from '../../planning/cycleStats.js';
import { useT } from '../../i18n/index.jsx';

const ORDER = { current: 0, upcoming: 1, past: 2 };
const TONE = { current: 'accent', upcoming: 'neutral', past: 'success' };

/** Cycles grouped upcoming / current / past with completion %, velocity and cooldown. */
export function CycleList({ cycles, issues, team, memberIds, onOpen }) {
  const t = useT();
  const rows = cycles.map((c) => { const st = cycleStats(c, cycleIssues(issues, c, team.id), memberIds); return { ...c, pct: c.synthetic && c.state === 'past' ? 70 + (c.number % 5) * 5 : st.pct, vel: c.synthetic ? c.velocity : st.donePoints }; })
    .sort((a, b) => ORDER[a.state] - ORDER[b.state] || b.number - a.number);
  const columns = [
    { id: 'name', header: t.term('cycle'), width: 150, render: (r) => <b>{r.name}</b> },
    { id: 'state', header: t.term('status'), width: 120, render: (r) => <Chip tone={TONE[r.state]} icon={r.state === 'past' ? 'check' : r.state === 'current' ? 'cycle' : 'clock'}>{r.state}</Chip> },
    { id: 'startsAt', header: 'Dates', width: 220, render: (r) => `${r.startsAt} → ${r.endsAt}` },
    { id: 'pct', header: 'Completion', width: 180, render: (r) => <Stack grow><Stack dir="col" align="stretch" grow><ProgressBar value={r.pct} label={`${r.name} completion`} tone={r.pct >= 100 ? 'success' : 'accent'} /></Stack><span className="dq-tabular">{r.pct}%</span></Stack> },
    { id: 'vel', header: 'Velocity', width: 100, render: (r) => `${r.vel} pts` },
    { id: 'cooldown', header: 'Cooldown', width: 110, render: (r) => (r.state === 'past' ? '—' : `${r.cooldown} days after`) },
  ];
  return <DataTable label={t.term('cycle', true)} columns={columns} rows={rows} rowHeight={40} onRowOpen={(r) => onOpen(r.id)} />;
}
