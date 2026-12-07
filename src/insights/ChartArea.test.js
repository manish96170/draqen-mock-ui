import { describe, it, expect } from 'vitest';
import { chartOptions, effectiveChart, isSeries } from './ChartArea.jsx';

const REASON = 'Burn-up uses all issues of this team, project or cycle';
const team = { kind: 'team', issues: [], extraFilter: false };
describe('chart types of the Insights panel', () => {
  it('offers Bar and, for a time measure, Scatter', () => {
    expect(chartOptions({ measure: 'count' }).map((o) => [o.id, !!o.reason])).toEqual([['bar', false], ['scatter', true]]);
    expect(chartOptions({ measure: 'cycle_time' }).find((o) => o.id === 'scatter').reason).toBeUndefined();
  });
  it('offers Burn-up and Flow only on a team or project scope and disables them with the reason when any filter applies', () => {
    expect(chartOptions({ measure: 'count' }, team).filter((o) => isSeries(o.id === 'flow' ? 'flow' : o.id)).map((o) => [o.id, o.reason])).toEqual([['burn_up', undefined], ['flow', undefined]]);
    const filtered = chartOptions({ measure: 'count' }, { ...team, extraFilter: true });
    expect(filtered.filter((o) => ['burn_up', 'flow'].includes(o.id)).every((o) => o.reason === REASON)).toBe(true);
    expect(chartOptions({ measure: 'count' }, null).some((o) => o.id === 'burn_up')).toBe(false);
  });
  it('falls back to Bar when the saved chart is not available', () => {
    expect(effectiveChart({ chart: 'burn_up', measure: 'count' }, { ...team, extraFilter: true })).toBe('bar');
    expect(effectiveChart({ chart: 'scatter', measure: 'count' }, team)).toBe('bar');
    expect(effectiveChart({ chart: 'flow', measure: 'count' }, team)).toBe('flow');
    expect(effectiveChart({ chart: 'scatter', measure: 'age' }, null)).toBe('scatter');
  });
});
