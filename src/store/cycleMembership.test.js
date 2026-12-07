import { describe, it, expect } from 'vitest';
import { planned, addedToCycle, GRACE_MS } from './cycleMembership.js';

const START = Date.parse('2026-11-18T00:00:00Z');
describe('planned (24 hour grace)', () => {
  it('just before the cycle starts is planned', () => { expect(planned(START - 1000, START)).toBe(true); });
  it('long before is planned', () => { expect(planned(START - 9 * 86400000, START)).toBe(true); });
  it('exactly at the 24 hour mark is planned', () => { expect(planned(START + GRACE_MS, START)).toBe(true); });
  it('one second after the 24 hour mark is added later', () => { expect(planned(START + GRACE_MS + 1000, START)).toBe(false); });
  it('one millisecond after is added later', () => { expect(planned(START + GRACE_MS + 1, START)).toBe(false); });
});
describe('addedToCycle', () => {
  const starts = { c1: START };
  const at = (ms) => new Date(ms).toISOString();
  it('no cycle is null (empty), never planned', () => { expect(addedToCycle({ cycleId: null }, starts)).toBe(''); });
  it('boundary cases from the stored timestamp', () => {
    expect(addedToCycle({ cycleId: 'c1', cycleAddedAt: at(START - 1000) }, starts)).toBe('planned');
    expect(addedToCycle({ cycleId: 'c1', cycleAddedAt: at(START + GRACE_MS) }, starts)).toBe('planned');
    expect(addedToCycle({ cycleId: 'c1', cycleAddedAt: at(START + GRACE_MS + 1000) }, starts)).toBe('added_later');
  });
  it('recomputed when the start date moves (no stored verdict)', () => {
    const i = { cycleId: 'c1', cycleAddedAt: at(START + 3 * 86400000) };
    expect(addedToCycle(i, { c1: START })).toBe('added_later');
    expect(addedToCycle(i, { c1: START + 3 * 86400000 })).toBe('planned');
  });
  it('falls back to the creation time and to null for an unknown cycle', () => {
    expect(addedToCycle({ cycleId: 'c1', createdAt: at(START - 1000) }, starts)).toBe('planned');
    expect(addedToCycle({ cycleId: 'zz', cycleAddedAt: at(START) }, starts)).toBe('');
  });
});
