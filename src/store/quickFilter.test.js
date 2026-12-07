import { describe, it, expect } from 'vitest';
import { scoreOf, rankValues, mergeValue, PER_PROVIDER, TOTAL } from './quickFilter.js';

const prov = (field, label, names, multi = false) => ({ field, label, multi, options: names.map((n, i) => ({ id: `${field}${i}`, label: n })) });
describe('scoreOf', () => {
  it('exact < word prefix < substring, casefolded', () => {
    expect(scoreOf('Done', 'DONE')).toBe(0);
    expect(scoreOf('In Progress', 'prog')).toBe(1);
    expect(scoreOf('Cancelled', 'cel')).toBe(2);
    expect(scoreOf('Todo', 'zz')).toBe(-1);
    expect(scoreOf('Todo', '  ')).toBe(-1);
  });
  it('normalises accents written in different forms', () => { expect(scoreOf('Zoe\u0301', 'zo\u00e9')).toBe(0); });
});
describe('rankValues', () => {
  const ps = [prov('status', 'Status', ['Design review', 'Review', 'Preview']), prov('label', 'Labels', ['review-blocker'], true)];
  it('exact first, then prefix, then substring', () => {
    const r = rankValues(ps, 'review');
    expect(r.map((x) => x.label)).toEqual(['Review', 'Design review', 'Preview', 'review-blocker']);
  });
  it('recency breaks ties inside a rank', () => {
    const p = [prov('assignee', 'Assignee', ['Sam Reyes', 'Sam Lee'])];
    expect(rankValues(p, 'sam').map((x) => x.label)).toEqual(['Sam Lee', 'Sam Reyes']);
    expect(rankValues(p, 'sam', ['assignee:assignee0']).map((x) => x.label)).toEqual(['Sam Reyes', 'Sam Lee']);
  });
  it('caps 10 per provider and 50 in total', () => {
    const many = Array.from({ length: 12 }, (_, i) => `item ${i}`);
    expect(rankValues([prov('a', 'A', many)], 'item')).toHaveLength(PER_PROVIDER);
    const six = ['a', 'b', 'c', 'd', 'e', 'f'].map((f) => prov(f, f, many));
    expect(rankValues(six, 'item')).toHaveLength(TOTAL);
  });
  it('empty query or no match gives nothing', () => { expect(rankValues(ps, '')).toEqual([]); expect(rankValues(ps, 'nomatch')).toEqual([]); });
  it('keeps one provider contiguous', () => {
    const r = rankValues([prov('a', 'A', ['xa', 'x']), prov('b', 'B', ['x'])], 'x');
    expect(r.map((x) => x.field)).toEqual(['a', 'a', 'b']);
  });
});
describe('mergeValue', () => {
  const ids = () => 'new';
  it('creates a condition, then merges the same field into one in', () => {
    const a = mergeValue([], { field: 'status', id: 's1' }, ids);
    expect(a).toEqual([{ id: 'new', field: 'status', op: 'in', value: ['s1'] }]);
    const b = mergeValue(a, { field: 'status', id: 's2' }, ids);
    expect(b).toHaveLength(1); expect(b[0].value).toEqual(['s1', 's2']);
  });
  it('does not repeat a value and leaves other fields alone', () => {
    const a = mergeValue([], { field: 'label', id: 'l1' }, ids);
    expect(mergeValue(a, { field: 'label', id: 'l1' }, ids)).toBe(a);
    expect(mergeValue(a, { field: 'status', id: 's1' }, ids)).toHaveLength(2);
  });
  it('a not-in condition of the same field stays separate', () => {
    const f = [{ id: 'x', field: 'status', op: 'nin', value: ['s9'] }];
    expect(mergeValue(f, { field: 'status', id: 's1' }, ids)).toHaveLength(2);
  });
});
