import { useMemo } from 'react';
import { InsightsChart } from '../ui-kit/InsightsChart/index.jsx';
import { ScatterChart } from '../ui-kit/ScatterChart/index.jsx';
import { ChartTypeSwitch } from '../ui-kit/ChartTypeSwitch/index.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { MEASURES, SLICES, TIME_MEASURES, footerLines } from '../store/insights.js';
import { buildScatter } from '../store/percentiles.js';
import { chipsFor } from '../store/clickToFilter.js';
import { presentValues } from '../store/facets.js';
import { NOW } from '../data/prng.js';

const name = (list, k) => list.find(([id]) => id === k)?.[1];
export const chartOptions = (spec) => [
  { id: 'bar', label: 'Bar' },
  { id: 'scatter', label: 'Scatter', reason: TIME_MEASURES.includes(spec.measure) ? undefined : 'needs a time measure (cycle time, lead time, issue age, time in status or triage time)' },
];

/** The chart of the Insights panel: chart type switch, then the bar chart (click-to-filter) or the scatterplot of a time measure. */
export function ChartArea({ issues, spec, data, lk, onChips, onOpenIssue, onChart }) {
  const toast = useToast();
  const options = chartOptions(spec);
  const chart = options.find((o) => o.id === spec.chart && !o.reason)?.id || 'bar';
  const caption = `${name(MEASURES, spec.measure)} by ${name(SLICES, spec.slice)}`;
  const sc = useMemo(() => (chart === 'scatter' ? buildScatter(issues, spec, lk, { now: NOW, specHash: `${spec.measure}|${spec.slice}|${spec.segment}` }) : null), [chart, issues, spec.measure, spec.slice, spec.segment, lk]); // eslint-disable-line react-hooks/exhaustive-deps
  const onPick = onChips && ((t) => {
    const label = (list, k) => list.find((x) => x.key === k)?.label;
    const chips = chipsFor(spec, t, { slice: label(data.buckets, t.sliceKey), segment: label(data.segments, t.segKey) }, lk.timezone);
    if (chips && !onChips(chips.map((c) => (c.key === 'none' ? { ...c, present: presentValues(issues, c.facet) } : c)))) toast.push({ title: 'At most 5 "See issues" chips', kind: 'warning' });
  });
  return (
    <>
      <ChartTypeSwitch value={chart} options={options} onChange={onChart} />
      {chart === 'scatter' && sc
        ? <ScatterChart {...sc} unit=" d" caption={caption} footer={footerLines(data)} onOpen={(p) => onOpenIssue?.(p.issueId, p.key)} />
        : <InsightsChart data={data} onPick={onPick} footer={footerLines(data)} caption={caption} />}
    </>
  );
}
