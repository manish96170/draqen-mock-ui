import { describe, it, expect } from 'vitest';
import { sumEstimate, totalState, effectiveMode, round1 } from './groupTotal.js';
import { runQuery } from './queryEngine.js';

describe('group total', () => {
  it('sums estimates, counts unestimated issues as 0 and rounds to one decimal', () => {
    expect(sumEstimate([{ estimate: 1.25 }, { estimate: 2.2 }, { estimate: null }, {}])).toEqual({ est: 3.5, unest: 2 });
    expect(round1(0.04)).toBe(0);
    expect(sumEstimate([{ estimate: null }])).toEqual({ est: 0, unest: 1 });
  });
  it('is hidden when no team has estimates, disabled when scales are mixed', () => {
    expect(totalState(['none']).state).toBe('hidden');
    expect(totalState([]).state).toBe('hidden');
    expect(totalState(['points', 'points']).state).toBe('on');
    expect(totalState(['points', 'none']).state).toBe('on');
    expect(totalState(['points', 'hours']).state).toBe('disabled');
    expect(totalState(['points', 'hours']).reason).toMatch(/different estimate scales/);
  });
  it('forces count unless the toggle is on and the user chose estimate', () => {
    expect(effectiveMode('estimate', 'on')).toBe('estimate');
    expect(effectiveMode('estimate', 'disabled')).toBe('count');
    expect(effectiveMode('estimate', 'hidden')).toBe('count');
    expect(effectiveMode('count', 'on')).toBe('count');
  });
  it('the query engine puts the sum and the unestimated count on each group row', () => {
    const mk = (id, estimate, statusId) => ({ id, key: id, number: 1, title: id, teamId: 't', statusId, statusCategory: 'unstarted', priority: 0, estimate, updatedAt: '2026-01-01', createdAt: '2026-01-01' });
    const rows = runQuery([mk('a', 3, 's1'), mk('b', 2.5, 's1'), mk('c', null, 's1'), mk('d', null, 's2')], { groupBy: 'status' }, { statuses: { s1: { name: 'A', order: 1 }, s2: { name: 'B', order: 2 } } }).rows.filter((r) => r.k === 'g');
    expect(rows.map((r) => [r.count, r.est, r.unest])).toEqual([[3, 5.5, 1], [1, 0, 1]]);
  });
});
