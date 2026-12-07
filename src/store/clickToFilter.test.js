import { describe, it, expect } from 'vitest';
import { chipsFor, weekRange, zonedMidnight } from './clickToFilter.js';
import { seeLeaf, addSee, presentValues } from './facets.js';
import { matchAst } from './queryEngine.js';
import { weekOf, computeInsights } from './insights.js';

describe('click-to-filter mapping (F08c 7)', () => {
  const spec = { slice: 'status', segment: 'assignee' };
  it('a bar gives one slice chip', () => expect(chipsFor({ slice: 'status', segment: 'none' }, { sliceKey: 's1' }, { slice: 'Todo' })).toEqual([{ facet: 'status', key: 's1', label: 'Todo' }]));
  it('a segment or cell gives the slice and the segment chip', () => {
    expect(chipsFor(spec, { sliceKey: 's1', segKey: 'm1' }, { slice: 'Todo', segment: 'Ada' }).map((c) => [c.facet, c.key])).toEqual([['status', 's1'], ['assignee', 'm1']]);
  });
  it('a row is the slice chip and a column header the segment chip', () => {
    expect(chipsFor(spec, { sliceKey: 's1' }).map((c) => c.facet)).toEqual(['status']);
    expect(chipsFor(spec, { segKey: 'm1' }).map((c) => c.facet)).toEqual(['assignee']);
  });
  it('No value maps to the facet key none', () => expect(chipsFor(spec, { sliceKey: '_none', segKey: '_none' }).map((c) => c.key)).toEqual(['none', 'none']));
  it('the Other bucket is not clickable, in a slice or a segment', () => {
    expect(chipsFor(spec, { sliceKey: '_other' })).toBeNull();
    expect(chipsFor(spec, { sliceKey: 's1', segKey: '_other' })).toBeNull();
  });
  it('slice and segment on the same facet give one chip, or nothing when they disagree', () => {
    expect(chipsFor({ slice: 'status', segment: 'status' }, { sliceKey: 's1', segKey: 's1' })).toHaveLength(1);
    expect(chipsFor({ slice: 'status', segment: 'status' }, { sliceKey: 's1', segKey: 's2' })).toBeNull();
  });
  it('the chips obey the one-per-facet and five chip rules', () => {
    let c = [];
    for (const f of ['a', 'b', 'c', 'd', 'e']) c = addSee(c, { facet: f, key: 'x' });
    expect(addSee(c, { facet: 'f', key: 'x' })).toBeNull();
    expect(addSee(c, { facet: 'a', key: 'y' })).toHaveLength(5);
  });
});

describe('date bucket expansion', () => {
  it('a UTC week is [Monday, next Monday)', () => {
    const r = weekRange('2026-11-02', 'created_date', 'UTC');
    expect([new Date(r.from).toISOString(), new Date(r.to).toISOString()]).toEqual(['2026-11-02T00:00:00.000Z', '2026-11-09T00:00:00.000Z']);
  });
  it('uses the workspace time zone, including a DST change inside the week', () => {
    expect(new Date(zonedMidnight('2026-11-02', 'Asia/Kolkata')).toISOString()).toBe('2026-11-01T18:30:00.000Z');
    const r = weekRange('2026-10-26', 'created_date', 'Europe/Berlin'); // clocks go back on Oct 25 2026, so the week starts at +01:00
    expect([new Date(r.from).toISOString(), (r.to - r.from) / 3600000]).toEqual(['2026-10-25T23:00:00.000Z', 168]);
    const w = weekRange('2026-10-19', 'created_date', 'Europe/Berlin');
    expect((w.to - w.from) / 3600000).toBe(169);
  });
  it('a due date range is two calendar dates', () => expect(weekRange('2026-12-28', 'due_date')).toEqual({ from: '2026-12-28', to: '2027-01-04' }));
  it('buckets by the workspace time zone so the chip matches the bar', () => {
    const iso = '2026-11-08T23:30:00Z'; // Sunday in UTC, Monday morning in Kolkata
    expect(weekOf(iso, 'UTC')).toBe('2026-11-02'); expect(weekOf(iso, 'Asia/Kolkata')).toBe('2026-11-09');
  });
  it('a date chip filters exactly the issues the bar counted', () => {
    const tz = 'Asia/Kolkata';
    const mk = (id, createdAt) => ({ id, statusId: 's1', statusCategory: 'unstarted', priority: 2, createdAt, updatedAt: createdAt, labelIds: [] });
    const issues = [mk('a', '2026-11-08T18:29:00Z'), mk('b', '2026-11-08T18:30:00Z'), mk('c', '2026-11-15T18:29:59Z'), mk('d', '2026-11-15T18:30:00Z')];
    const data = computeInsights(issues, { slice: 'created' }, { statuses: {}, members: {}, labels: {}, projects: {}, cycles: {}, types: {}, timezone: tz });
    for (const b of data.buckets) {
      const [chip] = chipsFor({ slice: 'created', segment: 'none' }, { sliceKey: b.key }, { slice: b.label }, tz);
      const leaf = seeLeaf(chip.facet, chip.key, [], chip.range);
      expect(issues.filter((i) => matchAst(i, leaf)).length).toBe(b.value);
    }
  });
  it('No value on a date axis matches issues without the date', () => {
    const leaf = seeLeaf('due_date', 'none');
    expect(matchAst({ dueDate: null }, leaf)).toBe(true); expect(matchAst({ dueDate: '2026-12-01' }, leaf)).toBe(false);
    const due = seeLeaf('due_date', '2026-11-30', [], weekRange('2026-11-30', 'due_date'));
    expect([matchAst({ dueDate: '2026-12-06' }, due), matchAst({ dueDate: '2026-12-07' }, due)]).toEqual([true, false]);
  });
  it('No value on a multi-valued facet is nin of the present values', () => {
    const issues = [{ assigneeId: 'm1' }, { assigneeId: null }];
    const leaf = seeLeaf('creator', 'none', presentValues([{ creatorId: 'm1' }], 'creator'));
    expect(matchAst({ creatorId: null }, leaf)).toBe(true); expect(matchAst({ creatorId: 'm1' }, leaf)).toBe(false); expect(issues).toHaveLength(2);
  });
});
