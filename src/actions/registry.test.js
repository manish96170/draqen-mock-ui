import { describe, it, expect } from 'vitest';
import { generateSeed } from '../data/seed/index.js';
import { PERSONAS } from '../personas/personas.js';
import { entitled } from '../personas/plans.js';
import { SHORTCUTS } from '../keymap/shortcuts.js';
import { makeCtx } from './ctx.js';
import { KEY_ACTIONS, KEY_ACTION_IDS, NON_MENU } from './keys.js';
import { ACTIONS, ACTION_IDS, SURFACES, menuFor, commandsFor, visibleActions } from './registry/index.js';

const data = generateSeed({ issueCount: 120 });
const byKey = (k) => data.issues.find((i) => i.key === k);
const personal = { favorites: [], subscriptions: {}, reminders: {}, folders: [] };
const noop = new Proxy({}, { get: () => () => {} });
const persona = (id) => { const p = PERSONAS.find((x) => x.id === id); const m = data.members.find((x) => x.id === p.memberId); return { p, persona: { kind: p.kind, memberId: p.memberId, teamCount: m?.teamIds.length || 0 } }; };
const ctx = (issues, { as = 'admin', plan = 'Enterprise', surface = issues.length > 1 ? 'bulk' : 'row', opts } = {}) => {
  const { p, persona: pr } = persona(as);
  return makeCtx({ surface, issues: [].concat(issues), data: { ...data, types: data.issueTypes }, personal, can: (x) => p.perms.includes(x), entitled: (f) => entitled(plan, f), persona: pr, opts });
};
const ids = (items) => items.filter((i) => i.id).map((i) => i.id);
const flat = (items) => items.flatMap((i) => [i, ...(i.sub && typeof i.sub.items !== 'function' ? flat(i.sub.items) : [])]);
const eng = data.issues.find((i) => i.teamId === 't-eng' && i.statusCategory === 'started' && !i.parentId);
const sup = data.issues.find((i) => i.teamId === 't-sup');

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

describe('gating: persona, plan, team and surface', () => {
  it('viewer sees no property rows, only Copy, Open in, Favorite, Subscribe and Remind me', () => {
    expect(ids(menuFor('row', ctx(eng, { as: 'viewer' }), noop))).toEqual(['issue.copy', 'issue.openIn', 'issue.favorite', 'issue.subscribe', 'issue.remind']);
  });
  it('customers and guests get no issue menu at all', () => { for (const p of ['customer_user', 'customer_admin', 'guest']) expect(menuFor('row', ctx(eng, { as: p }), noop), p).toEqual([]); });
  it('Delete needs issue.delete; Archive needs issue.update; developers get Archive but not Delete', () => {
    const dev = ids(menuFor('row', ctx(eng, { as: 'developer' }), noop));
    expect(dev).toContain('issue.archive'); expect(dev).not.toContain('issue.delete');
    expect(ids(menuFor('row', ctx(eng, { as: 'dev_lead' }), noop)).slice(-2)).toEqual(['issue.archive', 'issue.delete']);
  });
  it('plan gating: Cycle needs the cycles feature (Free omits it)', () => {
    expect(ids(menuFor('row', ctx(eng, { plan: 'Free' }), noop))).not.toContain('issue.cycle');
    expect(ids(menuFor('row', ctx(eng, { plan: 'Pro' }), noop))).toContain('issue.cycle');
  });
  it('team gating: Estimate is omitted for a team with scale none, Cycle for a team with cycles off', () => {
    const top = ids(menuFor('row', ctx(sup), noop));
    expect(top).not.toContain('issue.estimate'); expect(top).not.toContain('issue.cycle');
  });
  it('estimate rows follow the team scale', () => {
    const dsn = data.issues.find((i) => i.teamId === 't-dsn');
    const rows = menuFor('row', ctx(dsn), noop).find((i) => i.id === 'issue.estimate').sub.items('');
    expect(rows.map((r) => r.label)).toEqual(['No estimate', 'XS', 'S', 'M', 'L', 'XL']);
    const ops = data.issues.find((i) => i.teamId === 't-ops');
    expect(menuFor('row', ctx(ops), noop).find((i) => i.id === 'issue.estimate').sub.items('0.25')[0].label).toBe('Set to 0.25 h');
  });
  it('detail page omits the property pickers but keeps Due date and the page-only items', () => {
    const top = ids(menuFor('detail', ctx(eng, { surface: 'detail' }), noop));
    for (const x of ['issue.status', 'issue.priority', 'issue.assign', 'issue.labels', 'issue.project', 'issue.cycle', 'issue.estimate']) expect(top, x).not.toContain(x);
    for (const x of ['issue.dueDate', 'issue.addLink', 'issue.applyTemplate', 'issue.copy', 'issue.delete']) expect(top, x).toContain(x);
  });
  it('Open in: Peek is omitted on the peek, Full page on the detail, Desktop app only with the host option', () => {
    const rows = (surface, opts) => menuFor(surface, ctx(eng, { surface, opts }), noop).find((i) => i.id === 'issue.openIn').sub.items.map((r) => r.id);
    expect(rows('row')).toEqual(['open-tab', 'open-peek', 'open-full']);
    expect(rows('peek')).toEqual(['open-tab', 'open-full']);
    expect(rows('detail')).toEqual(['open-tab', 'open-peek']);
    expect(rows('row', { desktopLinkTemplate: 'myapp://issue/{key}' })).toContain('open-desktop');
    expect(rows('row', { prUrl: 'https://x.test/pr/1' })).toContain('open-pr');
  });
  it('Move rows appear only with manual sort and hide the edge rows', () => {
    const move = (opts) => menuFor('row', ctx(eng, { opts }), noop).find((i) => i.id === 'issue.move')?.sub.items.filter((r) => r.id).map((r) => r.id);
    expect(move({ manualSort: true, pos: { first: false, last: false } })).toEqual(['move-top', 'move-up', 'move-down', 'move-bottom', 'move-team']);
    expect(move({ manualSort: true, pos: { first: true, last: false } })).toEqual(['move-down', 'move-bottom', 'move-team']);
    expect(move({ manualSort: true, pos: { first: false, last: true } })).toEqual(['move-top', 'move-up', 'move-team']);
    expect(move({ manualSort: false })).toEqual(['move-team']);
    expect(menuFor('row', ctx(eng, { as: 'support_agent', opts: {} }), noop).find((i) => i.id === 'issue.move')).toBeUndefined();
  });
  it('Create related omits Sub-issue past the depth cap; Convert omits Epic for an epic and for teams without epics', () => {
    const rel = (opts) => menuFor('row', ctx(eng, { opts }), noop).find((i) => i.id === 'issue.createRelated').sub.items.map((r) => r.id);
    expect(rel({ maxDepth: 5 })).toContain('rel-sub'); expect(rel({ maxDepth: 1 })).not.toContain('rel-sub');
    const conv = (i, opts) => menuFor('row', ctx(i, { opts }), noop).find((x) => x.id === 'issue.convert')?.sub.items.map((r) => r.id);
    expect(conv(eng)).toContain('conv-epic'); expect(conv(eng, { epicTeams: [] })).not.toContain('conv-epic');
    expect(conv({ ...eng, typeId: 'ty-epic' })).toEqual(['conv-template']);
  });
  it('Mark as: Duplicate of is omitted when duplicates are off', () => {
    const rows = menuFor('row', ctx(eng, { opts: { duplicateOff: true } }), noop).find((i) => i.id === 'issue.markAs').sub.items.map((r) => r.id);
    expect(rows).not.toContain('mark-duplicate');
  });
  it('archived issues lose every edit row (Delete stays for those who may)', () => {
    expect(ids(menuFor('row', ctx({ ...eng, archivedAt: '2026-01-01' }), noop))).toEqual(['issue.copy', 'issue.openIn', 'issue.favorite', 'issue.subscribe', 'issue.remind', 'issue.delete']);
  });
});

describe('bulk selection (spec 5)', () => {
  const two = [eng, data.issues.find((i) => i.teamId === 't-eng' && i.id !== eng.id)];
  it('uses the shorter list: no Create related, Convert, Make a copy, Move, Open in', () => {
    const top = ids(menuFor('bulk', ctx(two), noop));
    for (const x of ['issue.createRelated', 'issue.convert', 'issue.clone', 'issue.move', 'issue.openIn']) expect(top, x).not.toContain(x);
    for (const x of ['issue.status', 'issue.labels', 'issue.copy', 'issue.moveTeam', 'issue.assignMe', 'issue.delete', 'issue.favorite']) expect(top, x).toContain(x);
  });
  it('Mark as drops Parent of and Duplicate of; Copy drops the Markdown and branch rows and labels the ID rows in plural', () => {
    const items = menuFor('bulk', ctx(two), noop);
    expect(ids(items.find((i) => i.id === 'issue.markAs').sub.items)).toEqual(['mark-subOf', 'mark-relates', 'mark-blocked_by', 'mark-blocks']);
    const copy = items.find((i) => i.id === 'issue.copy').sub.items;
    expect(copy.map((r) => r.label)).toEqual(['Copy issue IDs', 'Copy issue URLs', 'Copy titles']);
  });
  it('mixed teams hide the single-team pickers (Status, Estimate, Cycle)', () => {
    const top = ids(menuFor('bulk', ctx([eng, sup]), noop));
    for (const x of ['issue.status', 'issue.estimate', 'issue.cycle']) expect(top, x).not.toContain(x);
  });
  it('the command scope pill reads "n issues"', () => expect(commandsFor(ctx(two, { surface: 'command' }), { ...noop, openSub() {} })[0].group).toBe('2 issues'));
});
