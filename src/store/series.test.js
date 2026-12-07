import { describe, it, expect } from 'vitest';
import { dailySnapshots, seriesOf, journey, seriesAllowed, MAX_STEPS, CATEGORIES } from './series.js';

const D = 86400000;
const t0 = Date.parse('2026-11-02T00:00:00Z'); // a Monday
const mk = (id, off, cat, upd = off + 10, o = {}) => ({ id, statusCategory: cat, createdAt: new Date(t0 + off * D + 3600000).toISOString(), updatedAt: new Date(t0 + upd * D).toISOString(), ...o });
const now = t0 + 20 * D + 12 * 3600000;
const issues = [mk('a', 0, 'completed', 5), mk('b', 0, 'started', 9), mk('c', 2, 'canceled', 4), mk('d', 8, 'unstarted'), mk('e', 9, 'backlog'), mk('f', 3, 'completed', 3, { archivedAt: '2026-11-04T00:00:00Z' })];

describe('series snapshots', () => {
  const daily = dailySnapshots(issues, now);
  it('has one snapshot per day, deterministic, archived issues excluded', () => {
    expect(daily).toHaveLength(21); expect(daily[0].date).toBe('2026-11-02');
    expect(dailySnapshots(issues, now)).toEqual(daily);
    expect(daily.at(-1).scope).toBe(5);
  });
  it('scope, started, completed and canceled are cumulative and never shrink', () => {
    for (const k of ['scope', 'started', 'completed', 'canceled']) for (let n = 1; n < daily.length; n++) expect(daily[n][k]).toBeGreaterThanOrEqual(daily[n - 1][k]);
    expect(daily.at(-1)).toMatchObject({ scope: 5, completed: 1, canceled: 1 });
    expect(daily.at(-1).started).toBe(2);
  });
  it('the flow stock sums to the scope on every day and ends at the current categories', () => {
    for (const s of daily) expect(CATEGORIES.reduce((n, [k]) => n + s.stock[k], 0)).toBe(s.scope);
    expect(daily.at(-1).stock).toMatchObject({ completed: 1, canceled: 1, started: 1, unstarted: 1, backlog: 1 });
    expect(daily[0].stock.unstarted).toBe(2); // a and b before they start
  });
  it('derives a journey that starts after creation and ends at the last update', () => {
    const j = journey(issues[0]);
    expect(j.started).toBeGreaterThan(j.created); expect(j.started).toBeLessThan(j.ended); expect(journey(issues[3]).started).toBeNull();
  });
});

describe('series steps', () => {
  it('weekly steps take the last day of each week, labelled by Monday, the last one is today', () => {
    const s = seriesOf(issues, { step: 'week', now });
    expect(s.steps.map((x) => x.start)).toEqual(['2026-11-02', '2026-11-09', '2026-11-16']);
    expect(s.steps[0].date).toBe('2026-11-08'); expect(s.steps.at(-1).date).toBe('2026-11-22'); expect(s.lagSeconds).toBeGreaterThan(0);
  });
  it('monthly steps group by calendar month', () => {
    const s = seriesOf(issues, { step: 'month', now: Date.parse('2027-01-10T00:00:00Z') });
    expect(s.steps.map((x) => x.label)).toEqual(['2026-11', '2026-12', '2027-01']);
  });
  it('caps the range at 104 steps, keeping the newest', () => {
    const old = [mk('x', -1000, 'completed', 0)];
    const s = seriesOf(old, { step: 'week', now });
    expect(s.steps).toHaveLength(MAX_STEPS); expect(s.cut).toBeGreaterThan(0);
  });
  it('an empty scope has no steps', () => expect(seriesOf([], { now }).steps).toEqual([]));
});

describe('availability', () => {
  it('only an unfiltered team, project or cycle scope', () => {
    expect(seriesAllowed({ kind: 'team', extraFilter: false })).toBe(true);
    expect(seriesAllowed({ kind: 'team', extraFilter: true })).toBe(false);
    expect(seriesAllowed(null)).toBe(false);
  });
});
