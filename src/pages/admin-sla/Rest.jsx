import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chart, Kpi } from '../../ui-kit/Chart/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const S = SEEDS.sla;
const table = (label, rows, columns, h = '140px') => <Stack dir="col" height={h} align="stretch"><DataTable label={label} rows={rows} rowHeight={36} columns={columns} /></Stack>;

export function PauseAndEscalation() {
  return (
    <Stack dir="col" gap="5" align="stretch">
      <SectionCard title="Pause rules" description="The clock stops while these match. Pause reasons are logged.">
        {table('Pause rules', S.pauseRules, [{ id: 'when', header: 'When', width: 280 }, { id: 'reason', header: 'Logged reason', width: 200 }], '100px')}
      </SectionCard>
      <SectionCard title="Escalation steps" description="Per policy, at % of the target time.">
        {table('Escalations', S.escalations, [{ id: 'at', header: '% of target', width: 120, render: (r) => <Chip tone={r.at >= 100 ? 'danger' : r.at >= 75 ? 'warning' : 'neutral'}>{r.at}%</Chip> }, { id: 'action', header: 'Action', width: 420 }])}
      </SectionCard>
    </Stack>
  );
}

export function Reports() {
  const toast = useToast();
  const t = useT();
  const r = S.report;
  return (
    <SectionCard title="Compliance" actions={<Button onClick={() => toast.push({ title: 'Export started (CSV)' })}>Export</Button>}>
      <Stack dir="col" gap="5" align="stretch">
        <Stack gap="6" wrap><Kpi value={`${r.compliance}%`} label="Compliance" delta={1} /><Kpi value={r.breaches} label="Breaches" delta={-3} /><Kpi value={`${r.avgFirstResponse} min`} label="Avg first response" /><Kpi value={`${r.avgResolution} min`} label="Avg resolution" /></Stack>
        <Chart type="bar" label={`Compliance by ${t.term('team').toLowerCase()}`} data={r.byTeam.map(([l, v]) => ({ id: l, label: l, value: v }))} />
        <Chart type="line" label="Compliance trend (6 weeks)" data={r.trend.map((v, i) => ({ id: `w${i}`, label: `W${i + 1}`, value: v }))} />
      </Stack>
    </SectionCard>
  );
}

export function Overrides() {
  return (
    <SectionCard title="Overrides" description="Agents and leads can extend, stop or reset a ticket's SLA with a reason. Needs sla.override; audited.">
      <PermissionGate perm="admin.settings" mode="disable"><Stack dir="col" gap="3" align="stretch">
        {table('SLA overrides', S.overrides, [{ id: 'issue', header: 'Ticket', width: 100 }, { id: 'by', header: 'By', width: 130 }, { id: 'action', header: 'Change', width: 130 }, { id: 'reason', header: 'Reason', width: 240 }, { id: 'at', header: 'When', width: 150 }])}
      </Stack></PermissionGate>
    </SectionCard>
  );
}
