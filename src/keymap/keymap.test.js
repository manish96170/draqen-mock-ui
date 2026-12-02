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

describe('keymap: issue menu bindings (spec issue-context-menu 4.1, MOCK-TODO M-KEY-1..3)', () => {
  const keysOf = (a) => SHORTCUTS.filter((s) => s.action === a).map((s) => `${s.scope}:${s.keys}`);
  it('does not bind Shift+O globally (review provider only in scope reviews, create sub-issue in issue)', () => {
    expect(SHORTCUTS.filter((s) => s.keys === 'shift+o').map((s) => [s.action, s.scope])).toEqual([['review.openProvider', 'reviews'], ['issue.createSub', 'issue']]);
  });
  it('binds the missing property keys', () => {
    for (const [k, a] of [['shift+d', 'issue.dueDate'], ['shift+p', 'issue.project'], ['shift+e', 'issue.estimate'], ['shift+c', 'issue.cycle'], ['shift+s', 'issue.subscribe'], ['shift+w', 'issue.subscribers'],
      ['shift+m', 'issue.moveTeam'], ['shift+u', 'issue.setParent'], ['shift+f', 'issue.favorite'], ['shift+h', 'issue.remind'], ['l', 'issue.labels']]) expect(keysOf(a), a).toContain(`issue:${k}`);
  });
  it('binds Mark as (M chords), Copy (Y chords), Insights and the G chords', () => {
    expect(['m r', 'm b', 'm x', 'm m'].every((k) => SHORTCUTS.some((s) => s.keys === k && s.action.startsWith('mark.')))).toBe(true);
    expect(['y i', 'y u', 'y t', 'y l', 'y m', 'y e', 'y b'].every((k) => SHORTCUTS.some((s) => s.keys === k && s.action.startsWith('copy.')))).toBe(true);
    expect(keysOf('copy.branch')).toContain('issue:mod+shift+.');
    expect(keysOf('list.insights')).toEqual(['list:shift+i']);
    expect(keysOf('nav.drafts')).toEqual(['global:g shift+d']);
    expect(keysOf('nav.reminders')).toEqual(['global:g shift+h']);
  });
  it('maps both Backspace and Delete with the platform modifier to one delete action', () => {
    expect(keysOf('issue.delete').sort()).toEqual(['issue:mod+backspace', 'issue:mod+delete']);
    expect(eventKey({ key: 'Backspace', metaKey: true })).toBe('mod+backspace');
    expect(eventKey({ key: 'Delete', ctrlKey: true })).toBe('mod+delete');
    expect(eventKey({ key: 'Backspace', ctrlKey: true, shiftKey: true })).toBe('mod+shift+backspace');
  });
  it('reads Mod+Shift+. from the physical key and Shift+F10 / the menu key', () => {
    expect(eventKey({ key: '>', code: 'Period', metaKey: true, shiftKey: true })).toBe('mod+shift+.');
    expect(eventKey({ key: 'F10', shiftKey: true })).toBe('shift+f10');
    expect(eventKey({ key: 'ContextMenu' })).toBe('contextmenu');
  });
  it('opens the peek on Enter and the full page on Mod+Shift+Enter in the list scope', () => {
    expect(keysOf('list.open')).toEqual(['list:enter']);
    expect(keysOf('list.openFull')).toEqual(['list:mod+shift+enter']);
  });
  it('treats Shift+letter and chords as single-key shortcuts but not Mod combos', async () => {
    const { isSingleKey } = await import('./shortcuts.js');
    for (const k of ['s', 'shift+d', 'y i', 'g shift+d', 'm r']) expect(isSingleKey(k), k).toBe(true);
    for (const k of ['mod+backspace', 'mod+shift+.', 'alt+arrowup', 'shift+f10', 'enter', 'mod+k']) expect(isSingleKey(k), k).toBe(false);
  });
  it('never lets a chord prefix (y, m) be a complete single binding in the issue or list scopes', () => {
    for (const p of ['y', 'm']) expect(SHORTCUTS.some((s) => s.keys === p && ['issue', 'list', 'global'].includes(s.scope)), p).toBe(false);
  });
});
