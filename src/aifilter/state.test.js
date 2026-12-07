import { describe, it, expect } from 'vitest';
import { reduce, INITIAL, unavailableReason, aiFilterVisible } from './state.js';

const result = { kind: 'proposed', leaves: [], unresolved: [], explanation: 'x' };
describe('AI filter box state', () => {
  it('goes idle, loading, proposed and back to idle on discard', () => {
    let s = reduce(INITIAL, { type: 'start' });
    expect(s.status).toBe('loading');
    s = reduce(s, { type: 'done', result });
    expect(s.status).toBe('proposed');
    expect(reduce(s, { type: 'discard' })).toEqual(INITIAL);
  });
  it('takes the kind of the result (unresolved, empty)', () => {
    for (const kind of ['unresolved', 'empty']) expect(reduce({ status: 'loading' }, { type: 'done', result: { ...result, kind } }).status).toBe(kind);
  });
  it('a cancelled request ignores its late answer', () => {
    let s = reduce(reduce(INITIAL, { type: 'start' }), { type: 'cancel' });
    expect(s).toEqual(INITIAL);
    s = reduce(s, { type: 'done', result });
    expect(s.status).toBe('idle');
  });
  it('keeps an error for the retry button', () => {
    const s = reduce(reduce(INITIAL, { type: 'start' }), { type: 'fail', error: 'ai.unavailable' });
    expect(s).toMatchObject({ status: 'error', error: 'ai.unavailable' });
  });
  it('is visible only with permission, entitlement, host setting and a provider', () => {
    const ok = { canUse: true, entitled: true, host: {} };
    expect(aiFilterVisible(ok)).toBe(true);
    expect(aiFilterVisible({ ...ok, canUse: false })).toBe(false);
    expect(aiFilterVisible({ ...ok, entitled: false })).toBe(false);
    expect(aiFilterVisible({ ...ok, host: { aiFilterSetting: false } })).toBe(false);
    expect(aiFilterVisible({ ...ok, host: { aiProvider: false } })).toBe(false);
  });
  it('is disabled with a reason offline or over budget', () => {
    expect(unavailableReason({ offline: true })).toBe('Needs a connection');
    expect(unavailableReason({ overBudget: true })).toMatch(/paused/);
    expect(unavailableReason({})).toBe(null);
  });
});
