import { describe, it, expect } from 'vitest';
import { computeInsights, keysOf, toCsv, toMarkdownTable, footerLines, TIME_MEASURES, MAX_BUCKETS, MAX_SEGMENTS } from './insights.js';

const lk = { statuses: { s1: { name: 'Todo' }, s2: { name: 'Done' } }, members: { m1: 'Ada', m2: 'Linus' }, labels: { l1: 'bug', l2: 'ux' }, projects: {}, cycles: {}, types: {} };
const mk = (id, o = {}) => ({ id, statusId: 's1', statusCategory: 'unstarted', priority: 2, assigneeId: 'm1', labelIds: [], createdAt: '2026-11-02T10:00:00Z', updatedAt: '2026-11-12T10:00:00Z', ...o });
const now = Date.parse('2026-12-02T00:00:00Z');

describe('insights', () => {
  const issues = [mk('a'), mk('b', { statusId: 's2', statusCategory: 'completed' }), mk('c', { assigneeId: 'm2', priority: 1 }), mk('d', { assigneeId: null })];
  it('counts by slice, sorted by value, total equals the list size', () => {
    const r = computeInsights(issues, { slice: 'status' }, lk);
    expect(r.total).toBe(4); expect(r.buckets.map((b) => [b.label, b.value])).toEqual([['Todo', 3], ['Done', 1]]);
  });
  it('stacks by segment and reports the segment list', () => {
    const r = computeInsights(issues, { slice: 'status', segment: 'assignee' }, lk);
    expect(r.segments.map((s) => s.label).sort()).toEqual(['Ada', 'Linus', 'No value']);
    expect(r.buckets[0].by).toEqual({ m1: 1, m2: 1, _none: 1 });
  });
  it('hides the empty segment on request', () => expect(computeInsights(issues, { slice: 'status', segment: 'assignee', hideEmptySegment: true }, lk).segments.map((s) => s.key)).not.toContain('_none'));
  it('fans label slices out and uses No value for unlabelled issues', () => {
    const r = computeInsights([mk('a', { labelIds: ['l1', 'l2'] }), mk('b'), mk('c', { labelIds: ['l1'] })], { slice: 'label' }, lk);
    expect(Object.fromEntries(r.buckets.map((b) => [b.label, b.value]))).toEqual({ bug: 2, ux: 1, 'No value': 1 });
  });
  it('buckets date axes by week start (Monday), chronological', () => {
    expect(keysOf(mk('a'), 'created', lk)[0].key).toBe('2026-11-02');
    const r = computeInsights([mk('a'), mk('b', { createdAt: '2026-11-04T00:00:00Z' }), mk('c', { createdAt: '2026-11-10T00:00:00Z' })], { slice: 'created' }, lk);
    expect(r.buckets.map((b) => [b.key, b.value])).toEqual([['2026-11-02', 2], ['2026-11-09', 1]]);
  });
  it('time measures average per bucket and ignore issues without a value', () => {
    const r = computeInsights(issues, { measure: 'lead_time', slice: 'status' }, lk);
    expect(r.buckets).toHaveLength(1); expect(r.buckets[0]).toMatchObject({ label: 'Done', value: 10 });
    expect(computeInsights(issues, { measure: 'age', slice: 'status', now }, lk).buckets[0].value).toBe(29.6);
  });
  it('caps buckets and segments with an Other row', () => {
    const many = Array.from({ length: MAX_BUCKETS + 20 }, (_, k) => mk(`x${k}`, { assigneeId: `m${k}`, labelIds: [] }));
    const r = computeInsights(many, { slice: 'assignee', segment: 'priority' }, { ...lk, members: Object.fromEntries(many.map((x) => [x.assigneeId, x.assigneeId])) });
    expect(r.buckets).toHaveLength(MAX_BUCKETS); expect(r.buckets.at(-1).label).toBe('Other'); expect(r.truncated.slices).toBe(true);
    const seg = computeInsights(many, { slice: 'status', segment: 'assignee' }, { ...lk, members: Object.fromEntries(many.map((x) => [x.assigneeId, x.assigneeId])) });
    expect(seg.segments).toHaveLength(MAX_SEGMENTS); expect(seg.segments.at(-1).label).toBe('Other');
  });
  it('exports CSV and a Markdown table', () => {
    const r = computeInsights(issues, { slice: 'status' }, lk);
    expect(toCsv(r).split('\n')[0]).toBe('"Slice","Value"'); expect(toCsv(r)).toContain('"Todo","3"');
    expect(toMarkdownTable(r)).toContain('| Todo | 3 |');
  });
  it('effort sums the estimates and counts an unestimated issue as zero', () => {
    const r = computeInsights([mk('a', { estimate: 3 }), mk('b', { estimate: 5 }), mk('c')], { measure: 'effort', slice: 'status' }, lk);
    expect(r.buckets[0].value).toBe(8);
  });
  it('effort reports the unestimated issues in the footer', () => {
    const r = computeInsights([mk('a', { estimate: 3 }), mk('b'), mk('c', { estimate: null })], { measure: 'effort', slice: 'status' }, lk);
    expect(r.footers.unestimated).toBe(2); expect(footerLines(r)).toEqual(['2 unestimated']);
    expect(footerLines(computeInsights([mk('a', { estimate: 1 })], { measure: 'effort' }, lk))).toEqual([]);
  });
  it('triage time uses entered and triaged timestamps, excludes pending issues and counts them', () => {
    const t = (id, e, d, o = {}) => mk(id, { triageEnteredAt: e, triagedAt: d, ...o });
    const list = [t('a', '2026-11-02T00:00:00Z', '2026-11-04T00:00:00Z'), t('b', '2026-11-02T00:00:00Z', '2026-11-03T00:00:00Z'), t('c', '2026-11-05T00:00:00Z', null, { statusCategory: 'triage' }), mk('d')];
    const r = computeInsights(list, { measure: 'triage_time', slice: 'status' }, lk);
    expect(r.buckets).toHaveLength(1); expect(r.buckets[0].value).toBe(1.5);
    expect(r.footers.stillInTriage).toBe(1); expect(footerLines(r)).toEqual(['1 still in triage']); expect(r.total).toBe(4);
  });
  it('lists the time measures that can be a scatterplot', () => expect(TIME_MEASURES).toEqual(['cycle_time', 'lead_time', 'age', 'time_in_status', 'triage_time']));
});
