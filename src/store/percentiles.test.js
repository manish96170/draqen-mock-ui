import { describe, it, expect } from 'vitest';
import { percentileOf, percentiles, samplePoints, buildScatter, hash32, POINT_LIMIT, OUTLIER_EXTRA } from './percentiles.js';

const lcg = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
/** Oracle: selection of the k-th smallest by repeated minimum extraction, interpolation written out from the definition of percentile_cont. */
function oracle(values, p) {
  const rest = [...values]; const order = [];
  while (rest.length) { let m = 0; for (let k = 1; k < rest.length; k++) if (rest[k] < rest[m]) m = k; order.push(rest.splice(m, 1)[0]); }
  const rank = p * (order.length - 1); const below = Math.floor(rank); const frac = rank - below;
  return frac === 0 ? order[below] : order[below] * (1 - frac) + order[below + 1] * frac;
}

describe('percentiles', () => {
  it('matches known values', () => {
    expect(percentileOf([1, 2, 3, 4, 5], 0.5)).toBe(3);
    expect(percentileOf([1, 2, 3, 4], 0.25)).toBeCloseTo(1.75); expect(percentileOf([1, 2, 3, 4], 0.95)).toBeCloseTo(3.85);
    expect(percentileOf([7], 0.95)).toBe(7);
  });
  it('equals the oracle on random sets of every small size', () => {
    const r = lcg(7);
    for (let n = 5; n < 60; n++) {
      const v = Array.from({ length: n }, () => Math.round(r() * 1000) / 10);
      const got = percentiles(v);
      for (const [k, p] of [['p25', 0.25], ['p50', 0.5], ['p75', 0.75], ['p95', 0.95]]) expect(got[k]).toBeCloseTo(oracle(v, p), 9);
      expect(got.n).toBe(n);
    }
  });
  it('shows too few below five values', () => { expect(percentiles([1, 2, 3, 4])).toBeNull(); expect(percentiles([1, 2, 3, 4, 5])).not.toBeNull(); });
  it('does not depend on the input order', () => {
    const v = [9, 1, 5, 3, 7, 2, 8]; expect(percentiles(v)).toEqual(percentiles([...v].reverse()));
  });
});

const pts = (n, f = (k) => k) => Array.from({ length: n }, (_, k) => ({ id: `i${k}:s`, value: f(k), sliceKey: 's' }));
describe('sampling', () => {
  it('returns everything when the set fits', () => { const p = pts(POINT_LIMIT); expect(samplePoints(p).sampled).toBe(false); expect(samplePoints(p).points).toHaveLength(POINT_LIMIT); });
  it('is deterministic, order independent and changes with the spec hash', () => {
    const p = pts(3000);
    const a = samplePoints(p, { specHash: 'x' }); const b = samplePoints([...p].reverse(), { specHash: 'x' });
    expect(a.sampled).toBe(true);
    expect(b.points.map((x) => x.id).sort()).toEqual(a.points.map((x) => x.id).sort());
    expect(samplePoints(p, { specHash: 'y' }).points.map((x) => x.id)).not.toEqual(a.points.map((x) => x.id));
    expect(a.points).toHaveLength(POINT_LIMIT + a.extras);
  });
  it('keeps the outliers above p99 and adds at most 50 points for them', () => {
    const p = pts(4000, (k) => (k >= 3900 ? 10000 + k : k % 100));
    const s = samplePoints(p, { specHash: 'o' });
    const p99 = percentileOf(p.map((x) => x.value).sort((a, b) => a - b), 0.99);
    const above = p.filter((x) => x.value > p99).sort((a, b) => b.value - a.value).slice(0, OUTLIER_EXTRA);
    const kept = new Set(s.points.map((x) => x.id));
    expect(above.length).toBeGreaterThan(30);
    for (const x of above) expect(kept.has(x.id)).toBe(true);
    expect(s.extras).toBeLessThanOrEqual(OUTLIER_EXTRA);
    expect(s.points.length).toBeLessThanOrEqual(POINT_LIMIT + OUTLIER_EXTRA);
  });
  it('hashes stably', () => expect(hash32('a')).toBe(3826002220));
});

describe('buildScatter', () => {
  const lk = { statuses: { s1: { name: 'Todo' }, s2: { name: 'Done' } }, members: { m1: 'Ada', m2: 'Lin' }, labels: {}, projects: {}, cycles: {}, types: {} };
  const mk = (k, o = {}) => ({ id: `i${k}`, key: `E-${k}`, title: `T${k}`, statusId: k % 2 ? 's1' : 's2', statusCategory: 'completed', assigneeId: k % 3 ? 'm1' : 'm2', createdAt: '2026-11-01T00:00:00Z', updatedAt: new Date(Date.parse('2026-11-01T00:00:00Z') + (k + 2) * 86400000).toISOString(), ...o });
  const issues = Array.from({ length: 5200 }, (_, k) => mk(k));
  const sc = buildScatter(issues, { measure: 'lead_time', slice: 'status', segment: 'assignee' }, lk, { now: Date.parse('2026-12-01T00:00:00Z') });
  it('percentiles are computed over every point, not over the sample', () => {
    expect(sc.sampled).toBe(true); expect(sc.pointCount).toBe(5200);
    const all = issues.map((_, k) => k + 2);
    expect(sc.overall.n).toBe(5200); expect(sc.overall.p50).toBeCloseTo(percentileOf(all, 0.5), 9);
    const todo = sc.slices.find((s) => s.key === 's1'); expect(todo.n).toBe(2600);
    expect(todo.pct.p95).toBeCloseTo(percentileOf(all.filter((_, k) => k % 2 === 1), 0.95), 9);
  });
  it('samples deterministically with the full outlier set kept', () => {
    const again = buildScatter(issues, { measure: 'lead_time', slice: 'status', segment: 'assignee' }, lk, { now: Date.parse('2026-12-01T00:00:00Z') });
    expect(again.points.map((p) => p.id)).toEqual(sc.points.map((p) => p.id));
  });
  it('slices with fewer than five issues have no percentiles', () => {
    const r = buildScatter(issues.slice(0, 7), { measure: 'lead_time', slice: 'status', segment: 'none' }, lk, {});
    expect(r.slices.map((s) => [s.n, s.pct === null])).toEqual([[4, true], [3, true]]); expect(r.overall).not.toBeNull();
  });
  it('is only for time measures and drops issues without a value or that cannot be read', () => {
    expect(buildScatter(issues, { measure: 'count', slice: 'status', segment: 'none' }, lk)).toBeNull();
    const r = buildScatter([mk(1), mk(2, { statusCategory: 'started' }), mk(3)], { measure: 'lead_time', slice: 'status', segment: 'none' }, lk, { canRead: (i) => i.id !== 'i3' });
    expect(r.pointCount).toBe(1); expect(r.points[0].title).toBe('T1');
  });
  it('merges slices beyond twelve into Other', () => {
    const many = Array.from({ length: 40 }, (_, k) => mk(k, { assigneeId: `m${k}` }));
    const r = buildScatter(many, { measure: 'lead_time', slice: 'assignee', segment: 'none' }, { ...lk, members: Object.fromEntries(many.map((x) => [x.assigneeId, x.assigneeId])) });
    expect(r.slices).toHaveLength(12); expect(r.slices.at(-1)).toMatchObject({ key: '_other', otherN: 29 });
  });
});
