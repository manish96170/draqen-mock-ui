import { describe, it, expect } from 'vitest';
import { SHORTCUTS } from '../keymap/shortcuts.js';
import { KEY_ACTIONS, KEY_ACTION_IDS, NON_MENU } from './keys.js';
import { ACTIONS, ACTION_IDS, SURFACES, menuFor, commandsFor, visibleActions } from './registry/index.js';

import { noop, ctx, ids, eng } from './testUtil.js';

describe('action registry', () => {
  it('has unique ids and only known surfaces', () => {
    expect(new Set(ACTION_IDS).size).toBe(ACTION_IDS.length);
    ACTIONS.forEach((a) => a.surfaces.forEach((s) => expect(SURFACES, a.id).toContain(s)));
  });
  it('builds an item for every visible action on every surface (no surface defines its own action)', () => {
    for (const s of SURFACES) for (const { action } of visibleActions(s, ctx(s === 'bulk' ? [eng, eng] : eng, { surface: s }))) expect(ACTION_IDS).toContain(action.id);
    for (const s of SURFACES) expect(menuFor(s, ctx(eng, { surface: s }), noop).length, s).toBeGreaterThan(0);
  });
  it('every issue-scope shortcut action maps to a registry action (keymap parity)', () => {
    const scoped = SHORTCUTS.filter((s) => s.scope === 'issue' && /^(issue|copy|mark)\./.test(s.action) && !NON_MENU.includes(s.action));
    expect(scoped.length).toBeGreaterThan(30);
    for (const s of scoped) expect(KEY_ACTION_IDS, s.action).toContain(s.action);
    for (const [k, v] of Object.entries(KEY_ACTIONS)) if (v.sub) expect(ACTION_IDS, k).toContain(v.sub);
  });
  it('lists every spec item on the admin row menu in the observed order', () => {
    const top = ids(menuFor('row', ctx(eng), noop));
    expect(top).toEqual(['issue.status', 'issue.priority', 'issue.assign', 'issue.dueDate', 'issue.labels', 'issue.project', 'issue.estimate', 'issue.cycle', 'issue.moreProps', 'issue.createRelated', 'issue.markAs',
      'issue.copy', 'issue.convert', 'issue.clone', 'issue.move', 'issue.openIn', 'issue.favorite', 'issue.subscribe', 'issue.remind', 'issue.archive', 'issue.delete']);
  });
  it('gives each property submenu its filter placeholder and the spec rows', () => {
    const items = menuFor('row', ctx(eng), noop);
    const sub = (id) => items.find((i) => i.id === id).sub;
    expect(sub('issue.status').placeholder).toBe('Change status...');
    expect(ids(sub('issue.priority').items).length).toBe(5);
    expect(sub('issue.dueDate').hint).toBe('Try: 24h, 7 days, Feb 9');
    expect(sub('issue.remind').hint).toBe('Try: 4 pm, 2 days, in 5 weeks');
    expect(sub('issue.assign').items[0].label).toBe('No assignee');
    expect(sub('issue.assign').items[1].label).toMatch(/\(me\)/);
    expect(ids(sub('issue.copy').items)).toEqual(['copy.id', 'copy.url', 'copy.title', 'copy.titleLink', 'copy.markdown', 'copy.everything', 'copy.branch']);
    expect(ids(sub('issue.createRelated').items)).toEqual(['rel-issue', 'rel-sub', 'rel-parent', 'rel-blocked', 'rel-blocking']);
    expect(ids(sub('issue.markAs').items)).toEqual(['mark-parentOf', 'mark-subOf', 'mark-relates', 'mark-blocked_by', 'mark-blocks', 'mark-duplicate']);
  });
  it('status rows are grouped by category with number keys and a check on the current status', () => {
    const rows = menuFor('row', ctx(eng), noop)[0].sub.items;
    expect(rows.find((r) => r.checked).id).toBe(eng.statusId);
    expect(rows.filter((r) => r.heading).length).toBeGreaterThan(3);
    expect(rows.filter((r) => r.key).map((r) => r.key)[0]).toBe('1');
  });
  it('due date: parser row, presets and remove row only with a due date', () => {
    const spec = menuFor('row', ctx(eng), noop).find((i) => i.id === 'issue.dueDate').sub;
    const base = spec.items('');
    expect(base.map((r) => r.id)).toContain('custom'); expect(base.some((r) => r.label === 'Tomorrow')).toBe(true);
    expect(spec.items('7 days')).toHaveLength(1); expect(spec.items('nonsense')).toEqual([]);
    expect(base.some((r) => r.id === 'remove')).toBe(!!eng.dueDate);
  });
  it('labels: tri-state in bulk and a create row for unknown text', () => {
    const a = { ...eng, labelIds: ['lb-1'] }, b = { ...eng, id: 'x', labelIds: [] };
    const c = ctx([a, b]);
    const labels = menuFor('bulk', c, noop).find((i) => i.id === 'issue.labels').sub.items('');
    expect(labels.find((r) => r.id === 'lb-1').checked).toBe('mixed');
    const q = menuFor('row', ctx(eng), noop).find((i) => i.id === 'issue.labels').sub.items('brand new');
    expect(q.at(-1).label).toBe('Create new label: "brand new"');
    const dev = menuFor('row', ctx(eng, { as: 'developer' }), noop).find((i) => i.id === 'issue.labels').sub.items('brand new');
    expect(dev.some((r) => r.id === 'create')).toBe(false);
  });
  it('flat command list carries the spec rows and opens submenus for property actions', () => {
    const cmds = commandsFor(ctx(eng, { surface: 'command' }), { ...noop, openSub: () => {} });
    const labels = cmds.map((c) => c.label);
    for (const l of ['Change status...', 'Assign to...', 'Set due date...', 'Copy ID', 'Copy issue as Markdown', 'Copy git branch name', 'Blocked by...', 'Make a copy...', 'Remind me...', 'Delete', 'Assign to me']) expect(labels, l).toContain(l);
    expect(cmds.every((c) => c.group === 'Issue actions')).toBe(true);
  });
});
