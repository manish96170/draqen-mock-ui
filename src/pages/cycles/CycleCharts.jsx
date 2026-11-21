import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SeriesChart } from '../../ui-kit/Chart/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';

/** Burndown, velocity and scope creep (rollups from cycle snapshots). */
export function CycleCharts({ cycle, stats, cycles }) {
  const days = cycle ? cycle.remaining.map((_, k) => `D${k + 1}`) : [];
  const past = cycles.filter((c) => c.state !== 'upcoming').sort((a, b) => a.number - b.number);
  return (
    <Stack dir="col" gap="5" align="stretch">
      {cycle && <SectionCard title="Burndown" description={`${cycle.name}: remaining points vs ideal`}>
        <SeriesChart label="Burndown" labels={days} series={[{ id: 'ideal', label: 'Ideal', dashed: true, tone: 6, values: stats.ideal }, { id: 'actual', label: 'Remaining', tone: 1, values: stats.actual }]} />
      </SectionCard>}
      <SectionCard title="Velocity" description="Completed points per cycle">
        <SeriesChart label="Velocity" labels={past.map((c) => `C${c.number}`)} height={160} series={[{ id: 'v', label: 'Completed points', bars: true, tone: 1, values: past.map((c) => (c.state === 'current' ? stats.donePoints : c.velocity || 20)) }]} />
      </SectionCard>
      {cycle && <SectionCard title="Scope creep" description="Issues added after the cycle started">
        <SeriesChart label="Scope creep" labels={['Added', 'Removed']} height={140} series={[{ id: 's', label: 'Issues', bars: true, tone: 3, values: [cycle.added, cycle.removed] }]} />
      </SectionCard>}
    </Stack>
  );
}
