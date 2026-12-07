import { useMemo } from 'react';
import { InsightsChart } from '../ui-kit/InsightsChart/index.jsx';
import { ScatterChart } from '../ui-kit/ScatterChart/index.jsx';
import { ScopeSeriesChart } from '../ui-kit/ScopeSeriesChart/index.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { MEASURES, SLICES, TIME_MEASURES, footerLines } from '../store/insights.js';
import { buildScatter } from '../store/percentiles.js';
import { seriesOf, seriesAllowed, CATEGORIES, SERIES_REASON, MAX_STEPS } from '../store/series.js';
import { chipsFor } from '../store/clickToFilter.js';
import { presentValues } from '../store/facets.js';
import { NOW } from '../data/prng.js';

const name = (list, k) => list.find(([id]) => id === k)?.[1];
const SERIES = { burn_up: 'Burn-up', flow: 'Cumulative flow' };
/** Chart types of a spec; Burn-up and Flow exist only on a team or project scope (`scope`), and are disabled when any other filter applies. */
export const chartOptions = (spec, scope) => [
  { id: 'bar', label: 'Bar' },
  { id: 'scatter', label: 'Scatter', reason: TIME_MEASURES.includes(spec.measure) ? undefined : 'Scatter needs a time measure (cycle time, lead time, issue age, time in status or triage time)' },
  ...(scope ? ['burn_up', 'flow'].map((id) => ({ id, label: id === 'flow' ? 'Flow' : 'Burn-up', reason: seriesAllowed(scope) ? undefined : SERIES_REASON })) : []),
];

/** The chart in effect: the chosen one when it is available, else the bar chart (a measure change or a filter can make a chart type unavailable). */
export const effectiveChart = (spec, scope) => chartOptions(spec, scope).find((o) => o.id === spec.chart && !o.reason)?.id || 'bar';
export const isSeries = (chart) => !!SERIES[chart];

/** The chart of the Insights panel: the bar chart (click-to-filter), the scatterplot of a time measure, or a burn-up or flow series. */
export function ChartArea({ issues, spec, data, lk, scope, step = 'week', onChips, onOpenIssue }) {
  const toast = useToast();
  const chart = effectiveChart(spec, scope);
  const caption = SERIES[chart] ? `${SERIES[chart]} of ${scope.name}` : `${name(MEASURES, spec.measure)} by ${name(SLICES, spec.slice)}`;
  const sc = useMemo(() => (chart === 'scatter' ? buildScatter(issues, spec, lk, { now: NOW, specHash: `${spec.measure}|${spec.slice}|${spec.segment}` }) : null), [chart, issues, spec.measure, spec.slice, spec.segment, lk]); // eslint-disable-line react-hooks/exhaustive-deps
  const series = useMemo(() => (SERIES[chart] ? seriesOf(scope.issues, { step, now: NOW }) : null), [chart, scope, step]);
  const onPick = onChips && ((t) => {
    const label = (list, k) => list.find((x) => x.key === k)?.label;
    const chips = chipsFor(spec, t, { slice: label(data.buckets, t.sliceKey), segment: label(data.segments, t.segKey) }, lk.timezone);
    if (chips && !onChips(chips.map((c) => (c.key === 'none' ? { ...c, present: presentValues(issues, c.facet) } : c)))) toast.push({ title: 'At most 5 "See issues" chips', kind: 'warning' });
  });
  const lag = [`Rollups refresh every 5 minutes, so the latest point can be up to ${Math.round((series?.lagSeconds || 0) / 60)} minutes old. Archived issues are not counted.`, ...(series?.cut ? [`Showing the newest ${MAX_STEPS} steps.`] : [])];
  return (
    <>
      {series ? (series.steps.length ? <ScopeSeriesChart kind={chart} steps={series.steps} categories={CATEGORIES} caption={caption} footer={lag} /> : <p role="status">No issues match</p>)
        : chart === 'scatter' && sc ? <ScatterChart {...sc} unit=" d" caption={caption} footer={footerLines(data)} onOpen={(p) => onOpenIssue?.(p.issueId, p.key)} />
          : <InsightsChart data={data} onPick={onPick} footer={footerLines(data)} caption={caption} />}
    </>
  );
}
