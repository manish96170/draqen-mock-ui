import { describe, it, expect } from 'vitest';
import { runQuery, OTHER_PARENTS } from './queryEngine.js';
import { validGroup, effectiveGroup, subGroupings, spansTeams } from './groupOptions.js';
import { dropPatch, wouldCycle, columnsOf } from './groupDrop.js';

const mk = (id, o = {}) => ({ id, key: id.toUpperCase(), number: 1, title: id, teamId: 't1', statusId: 's1', statusCategory: 'unstarted', priority: 0, updatedAt: '2026-01-01', createdAt: '2026-01-01', labelIds: [], ...o });
const names = { p1: 'P-1 Epic', p2: 'P-2 Other' };

describe('group by parent', () => {
  const issues = [mk('a', { parentId: 'p1' }), mk('b', { parentId: 'p1' }), mk('c', { parentId: 'p2' }), mk('d'), mk('e', { parentId: 'gone' }), mk('p1'), mk('p2')];
  const run = (q) => runQuery(issues, { groupBy: 'parent', parents: names, ...q }, { teams: { t1: 'Eng' } });
  it('makes a column per readable parent and puts the rest in No parent', () => {
    const g = run().rows.filter((r) => r.k === 'g');
    expect(g.map((r) => [r.title, r.count])).toEqual([['P-1 Epic', 2], ['P-2 Other', 1], ['No parent', 4]]);
  });
  it('an unreadable parent (not in the names map) lands in No parent without a name', () => {
    const rows = run().rows;
    const none = rows.findIndex((r) => r.k === 'g' && r.value === '');
    expect(rows.slice(none).filter((r) => r.k === 'i').map((r) => r.id)).toContain('e');
  });
  it('shows sub-issues even when nested is hidden', () => expect(run({ hideSubIssues: true }).total).toBe(7));
  it('caps parent columns and sums the tail into a read-only Other parents column', () => {
    const g = run({ parentCap: 1 }).rows.filter((r) => r.k === 'g');
    expect(g.map((r) => r.title)).toEqual(['P-1 Epic', 'No parent', 'Other parents']);
    expect(g.at(-1)).toMatchObject({ value: OTHER_PARENTS, readOnly: true, count: 1 });
  });
});

describe('group by team', () => {
  it('groups by team name', () => {
    const rows = runQuery([mk('a'), mk('b', { teamId: 't2' })], { groupBy: 'team' }, { teams: { t1: 'Eng', t2: 'Design' } }).rows.filter((r) => r.k === 'g');
    expect(rows.map((r) => r.title)).toEqual(['Design', 'Eng']);
  });
});

describe('group options', () => {
  it('parent needs the board, team needs several teams', () => {
    expect(validGroup('parent', { layout: 'list' })).toBe(false);
    expect(validGroup('parent', { layout: 'board' })).toBe(true);
    expect(validGroup('team', { multiTeam: false })).toBe(false);
    expect(validGroup('team', { multiTeam: true })).toBe(true);
    expect(effectiveGroup('parent', { layout: 'list' }, 'status')).toBe('status');
  });
  it('sub-grouping never offers parent or team', () => expect(subGroupings([['status', 'S'], ['parent', 'P'], ['team', 'T']]).map(([i]) => i)).toEqual(['status']));
  it('spans teams when two teams are present', () => { expect(spansTeams([mk('a'), mk('b')])).toBe(false); expect(spansTeams([mk('a'), mk('b', { teamId: 't2' })])).toBe(true); });
});

describe('drop into a group', () => {
  const all = { a: mk('a', { parentId: 'b' }), b: mk('b', { parentId: 'c' }), c: mk('c') };
  it('parent sets or clears parentId', () => {
    expect(dropPatch(all.c, { field: 'parent', value: 'a' }, all)).toEqual({ error: 'That would make the issue its own ancestor.' });
    expect(dropPatch(all.a, { field: 'parent', value: '' }, all)).toEqual({ patch: { parentId: null } });
    expect(dropPatch(all.c, { field: 'parent', value: '' }, all)).toEqual({ noop: true });
    expect(dropPatch(mk('x'), { field: 'parent', value: 'c' }, all)).toEqual({ patch: { parentId: 'c' } });
  });
  it('Other parents is read-only', () => expect(dropPatch(all.c, { field: 'parent', value: OTHER_PARENTS, readOnly: true }, all).error).toMatch(/read-only/));
  it('team asks for the Move to team dialog instead of patching', () => expect(dropPatch(all.c, { field: 'team', value: 't2' }, all)).toEqual({ dialog: 'moveTeam', teamId: 't2' }));
  it('detects cycles', () => { expect(wouldCycle('c', 'a', all)).toBe(true); expect(wouldCycle('a', 'c', all)).toBe(false); });
  it('columnsOf pairs group rows with their cards', () => {
    const cols = columnsOf([{ k: 'g', key: 'k' }, { k: 'i', id: 'a' }, { k: 'g', key: 'j' }], all);
    expect(cols.map((c) => [c.row.key, c.items.length])).toEqual([['k', 1], ['j', 0]]);
  });
});
