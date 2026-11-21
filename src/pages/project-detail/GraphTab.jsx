import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SeriesChart } from '../../ui-kit/Chart/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';

/** Progress graph: burn-up with scope line and target date marker; scope-change aware. */
export function GraphTab({ p, stats }) {
  const labels = p.scope.map((_, i) => `W${i + 1}`);
  const growth = p.scope.at(-1) - p.scope[0];
  return (
    <Stack dir="col" gap="5" align="stretch">
      <Stack gap="6"><StatTile label="Scope now" value={p.scope.at(-1)} hint={`+${growth} since start`} tone={growth > 8 ? 'warning' : 'neutral'} /><StatTile label="Completed" value={`${stats.pct}%`} hint="by issue count" /></Stack>
      <SectionCard title="Burn-up" description="Scope line moves when issues are added or removed.">
        <SeriesChart label="Project burn-up" labels={labels} marker={{ index: labels.length - 1, label: `Target ${p.targetDate}` }}
          series={[{ id: 'scope', label: 'Scope', tone: 3, values: p.scope }, { id: 'done', label: 'Completed', tone: 2, values: p.done }]} />
      </SectionCard>
    </Stack>
  );
}
