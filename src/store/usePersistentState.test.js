import { describe, it, expect, beforeEach } from 'vitest';
import { loadPersisted, savePersisted, resetPersistentState, onPersistentReset } from './usePersistentState.js';

const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, get length() { return Object.keys(mem).length; }, key: (i) => Object.keys(mem)[i] };

describe('usePersistentState helpers', () => {
  beforeEach(() => resetPersistentState());
  it('seeds, saves and survives a cold cache', () => {
    expect(loadPersisted('a', () => [1])).toEqual([1]);
    savePersisted('a', [1, 2]);
    expect(Object.keys(mem).some((k) => k.endsWith(':a'))).toBe(true);
    expect(loadPersisted('a', [])).toEqual([1, 2]);
  });
  it('reset clears values and runs module resetters', () => {
    let ran = 0;
    onPersistentReset(() => { ran += 1; });
    savePersisted('b', 5);
    resetPersistentState();
    expect(loadPersisted('b', 7)).toBe(7);
    expect(ran).toBe(1);
  });
});
