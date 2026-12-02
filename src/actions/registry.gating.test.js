import { describe, it, expect } from 'vitest';
import { noop, ctx, ids, eng, sup, data } from './testUtil.js';
import { menuFor, commandsFor } from './registry/index.js';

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
