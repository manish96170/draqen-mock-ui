import { describe, it, expect } from 'vitest';
import { eventKey } from './eventKey.js';
import { SHORTCUTS, RESERVED, GROUPS } from './shortcuts.js';

const overlap = (a, b) => a.scope === 'global' || b.scope === 'global' || a.scope === b.scope;

describe('keymap', () => {
  it('normalises events', () => {
    expect(eventKey({ key: 'k', metaKey: true })).toBe('mod+k');
    expect(eventKey({ key: 'V', shiftKey: true })).toBe('shift+v');
    expect(eventKey({ key: '?', shiftKey: true })).toBe('?');
  });
  it('never repeats a binding inside one scope', () => {
    const seen = new Set();
    for (const s of SHORTCUTS) { const k = `${s.scope}|${s.keys}`; expect(seen.has(k), k).toBe(false); seen.add(k); }
  });
  it('only repeats keys across disjoint scopes (never with global or chords)', () => {
    const by = {};
    SHORTCUTS.forEach((s) => (by[s.keys] ||= []).push(s));
    for (const list of Object.values(by)) if (list.length > 1) list.forEach((s) => expect(s.scope === 'global' && list.some((o) => o !== s && o.action !== s.action), s.keys).toBe(false));
  });
  it('has unique global bindings', () => {
    const g = SHORTCUTS.filter((s) => s.scope === 'global').map((s) => s.keys);
    expect(new Set(g).size).toBe(g.length - 1 /* ? and mod+/ share action, not keys */ + 1);
  });
  it('has no two bindings with the same keys in overlapping scopes (different actions)', () => {
    for (const a of SHORTCUTS) for (const b of SHORTCUTS) if (a !== b && a.keys === b.keys && overlap(a, b)) expect(a.action === b.action, `${a.keys} ${a.scope}/${b.scope}`).toBe(true);
  });
  it('has no chord whose first step is a complete binding in an overlapping scope (except the declared leader)', () => {
    for (const a of SHORTCUTS) for (const b of SHORTCUTS) {
      if (a === b || a.opens || !overlap(a, b)) continue;
      expect(b.keys.startsWith(`${a.keys} `), `${a.keys} (${a.scope}) shadows ${b.keys} (${b.scope})`).toBe(false);
    }
  });
  it('binds no browser- or OS-reserved key unless it is a flagged Linear binding', () => {
    const reserved = new Set(RESERVED.map((r) => r.keys));
    for (const s of SHORTCUTS) if (reserved.has(s.keys)) expect(s.linear, `${s.keys} is reserved and not Linear`).toBe(true);
  });
  it('never uses Alt+letter, Alt+Shift+letter or Ctrl+Alt+letter for Draqen bindings', () => {
    for (const s of SHORTCUTS) if (!s.linear) expect(/(^|\+)alt\+(shift\+)?[a-z0-9]$/.test(s.keys.split(' ')[0]) || /^mod\+alt\+/.test(s.keys), s.keys).toBe(false);
  });
  it('has the owner-decided replacements', () => {
    const k = (a) => SHORTCUTS.find((s) => s.action === a)?.keys;
    expect(k('queue.claimNext')).toBe('n');
    expect(k('rule.test')).toBe('t');
    expect(k('rule.publish')).toBe('mod+shift+enter');
    expect(k('composer.chord')).toBe('mod+shift+space');
    for (const [a, l] of [['toggleInternal', 'i'], ['translate', 't'], ['canned', 'r'], ['macros', 'm'], ['attach', 'a'], ['sendStatus', 's']]) expect(k(`composer.${a}`)).toBe(`mod+shift+space ${l}`);
  });
  it('has a help group for every binding', () => {
    for (const s of SHORTCUTS) expect(GROUPS, s.keys).toContain(s.group);
  });
});
