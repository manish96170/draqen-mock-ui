import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { PeekPanel } from '../ui-kit/PeekPanel/index.jsx';
import { InsightsChart } from '../ui-kit/InsightsChart/index.jsx';
import { Select } from '../ui-kit/Select/index.jsx';
import { Menu } from '../ui-kit/Menu/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { Checkbox } from '../ui-kit/Checkbox/index.jsx';
import { Chip } from '../ui-kit/Chip/index.jsx';
import { Stack } from '../ui-kit/Stack/index.jsx';
import { EntitlementLock } from '../ui-kit/EntitlementLock/index.jsx';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { personalActions } from '../store/index.js';
import { selectLookups } from '../store/selectors.js';
import { FacetPanel } from '../ui-kit/FacetPanel/index.jsx';
import { FACETS, computeFacet, presentValues } from '../store/facets.js';
import { chipsFor } from '../store/clickToFilter.js';
import { WORKSPACE } from '../data/seed/people.js';
import { computeInsights, MEASURES, SLICES, SEGMENTS, toCsv, toMarkdownTable, footerLines } from '../store/insights.js';
import { copyText } from '../actions/clipboard.js';
import { NOW } from '../data/prng.js';

const opts = (l, extra = []) => [...extra, ...l.map(([id, label]) => ({ id, label }))];
const download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };

/** View insights side panel (spec issue-list-surfaces 6, Plus tier): Measure, Slice, Segment, stacked chart and table, saved with the view. */
export default function InsightsPane({ issues, viewKey, onClose, facets, onSee, onChips }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const { entitled } = useCapabilities();
  const ins = useSelector((s) => s.personal.insights);
  const lk0 = useSelector(selectLookups);
  const labels = useSelector((s) => s.labels.entities);
  const spec = { measure: ins.measure, slice: ins.slice, segment: ins.segment, archived: ins.archived, hideEmpty: ins.hideEmpty };
  const saved = ins.savedFor[viewKey];
  const dirty = JSON.stringify(saved || {}) !== JSON.stringify(spec);
  const lk = useMemo(() => ({ ...lk0, labels: Object.fromEntries(Object.values(labels).map((l) => [l.id, l.name])), cycles: lk0.cycles || {}, timezone: WORKSPACE.timezone }), [lk0, labels]);
  const data = useMemo(() => computeInsights(issues, { ...spec, hideEmptySegment: spec.hideEmpty, now: NOW }, lk), [issues, ins.measure, ins.slice, ins.segment, ins.hideEmpty, lk]); // eslint-disable-line react-hooks/exhaustive-deps
  const facetResults = useMemo(() => (facets ? FACETS.map(([id]) => computeFacet(facets.issues, id, facets.lk)) : []), [facets]);
  const onPick = onChips && ((t) => {
    const label = (list, k) => list.find((x) => x.key === k)?.label;
    const chips = chipsFor(spec, t, { slice: label(data.buckets, t.sliceKey), segment: label(data.segments, t.segKey) }, WORKSPACE.timezone);
    if (chips && !onChips(chips.map((c) => (c.key === 'none' ? { ...c, present: presentValues(issues, c.facet) } : c)))) toast.push({ title: 'At most 5 "See issues" chips', kind: 'warning' });
  });
  const set = (p) => dispatch(personalActions.setInsights(p));
  const note = (title) => toast.push({ title, kind: 'success' });
  if (!entitled('view_insights')) return <PeekPanel title="Insights" onClose={onClose}><EntitlementLock feature="view_insights"><span /></EntitlementLock></PeekPanel>;
  const menu = [
    { id: 'link', label: 'Copy link', icon: 'link', onSelect: async () => { await copyText(location.href); note('Link copied'); } },
    { id: 'md', label: 'Copy insights as Markdown', onSelect: async () => { await copyText(toMarkdownTable(data)); note('Copied as Markdown'); } },
    { id: 'csv', label: 'Export insights as CSV', onSelect: () => download('insights.csv', toCsv(data), 'text/csv') },
    { id: 'refresh', label: 'Refresh', onSelect: () => note('Insights refreshed') },
  ];
  return (
    <PeekPanel title={`${data.total} issues`} onClose={onClose} width={480}
      actions={<><Chip tone="accent">Plus</Chip><Menu label="Insights menu" trigger={<IconButton size="sm" icon="more" label="Insights menu" />} items={menu} /></>}>
      <Stack dir="col" gap="3" align="stretch" style={{ padding: 16 }}>
        <label>Measure<Select aria-label="Measure" value={ins.measure} onChange={(v) => set({ measure: v })} options={opts(MEASURES)} /></label>
        <label>Slice<Select aria-label="Slice" value={ins.slice} onChange={(v) => set({ slice: v })} options={opts(SLICES)} /></label>
        <label>Segment<Select aria-label="Segment" value={ins.segment} onChange={(v) => set({ segment: v })} options={opts(SEGMENTS, [{ id: 'none', label: 'No value' }])} /></label>
        <Checkbox checked={!!ins.hideEmpty} onChange={(v) => set({ hideEmpty: v })} label="Hide empty segment" />
        {data.truncated.slices && <p role="status">Showing the top 199 slices and Other.</p>}
        <InsightsChart data={data} onPick={onPick} footer={footerLines(data)} caption={`${MEASURES.find(([k]) => k === ins.measure)[1]} by ${SLICES.find(([k]) => k === ins.slice)[1]}`} />
        {facets && onSee && <FacetPanel facets={FACETS} results={facetResults} onSee={onSee} />}
        <Button variant={dirty ? 'primary' : 'default'} disabled={!dirty} onClick={() => { set({ savedFor: { ...ins.savedFor, [viewKey]: spec } }); note('Insight saved with the view'); }}>Save current insight</Button>
      </Stack>
    </PeekPanel>
  );
}
