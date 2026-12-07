import { describe, it, expect } from 'vitest';
import { runQuery } from './queryEngine.js';
import { generateSeed } from '../data/seed/index.js';

const seed = generateSeed({ issueCount: 300 });
const meta = { statuses: Object.fromEntries(seed.statuses.map((s) => [s.id, { name: s.name, order: s.order, category: s.category }])) };

describe('queryEngine', () => {
  it('filters by team and priority', () => {
    const r = runQuery(seed.issues, { teamId: 't-eng', filter: { op: 'and', children: [{ field: 'priority', op: 'in', value: ['1'] }] } }, meta);
    for (const row of r.rows) expect(seed.issues.find((i) => i.id === row.id).priority).toBe(1);
  });
  it('groups with headers and honours collapse', () => {
    const r = runQuery(seed.issues, { teamId: 't-eng', groupBy: 'status' }, meta);
    const heads = r.rows.filter((x) => x.k === 'g');
    expect(heads.length).toBeGreaterThan(2);
    const c = runQuery(seed.issues, { teamId: 't-eng', groupBy: 'status', collapsed: [heads[0].key] }, meta);
    expect(c.rows.length).toBe(r.rows.length - heads[0].count);
  });
  it('sorts by priority asc (urgent first)', () => {
    const r = runQuery(seed.issues, { sort: { field: 'priority', dir: 'asc' } }, meta);
    expect(seed.issues.find((i) => i.id === r.rows[0].id).priority).toBe(1);
  });
  it('generates deterministic seed', () => expect(generateSeed({ issueCount: 50 }).issues[7].title).toBe(generateSeed({ issueCount: 50 }).issues[7].title));
  it('manual sort uses order, falling back to the issue number', () => {
    const a = [{ id: 'a', number: 1, title: 'a', updatedAt: '1', statusCategory: 'started' }, { id: 'b', number: 2, order: 0, title: 'b', updatedAt: '1', statusCategory: 'started' }];
    expect(runQuery(a, { sort: { field: 'manual', dir: 'asc' } }).rows.map((r) => r.id)).toEqual(['b', 'a']);
  });
  it('hides archived issues unless asked and hides triage only when showTriage is false', () => {
    const l = [{ id: 'a', number: 1, title: 'a', updatedAt: '1', statusCategory: 'started', archivedAt: '2026-01-01' }, { id: 'b', number: 2, title: 'b', updatedAt: '1', statusCategory: 'triage' }, { id: 'c', number: 3, title: 'c', updatedAt: '1', statusCategory: 'started' }];
    expect(runQuery(l, {}).rows.map((r) => r.id)).toEqual(['b', 'c']);
    expect(runQuery(l, { showTriage: false }).rows.map((r) => r.id)).toEqual(['c']);
    expect(runQuery(l, { includeArchived: true }).total).toBe(3);
  });
  it('completed window keeps recent completed issues, none hides them, current cycle keeps its own', () => {
    const now = Date.parse('2026-12-02T00:00:00Z');
    const l = [{ id: 'old', number: 1, title: 'o', updatedAt: '2026-10-01T00:00:00Z', statusCategory: 'completed', cycleId: 'c1' }, { id: 'new', number: 2, title: 'n', updatedAt: '2026-12-01T00:00:00Z', statusCategory: 'completed', cycleId: 'c2' }, { id: 'open', number: 3, title: 'p', updatedAt: '2026-01-01T00:00:00Z', statusCategory: 'started' }];
    const ids = (q) => runQuery(l, { now, ...q }).rows.map((r) => r.id).sort();
    expect(ids({ completedWindow: 'all' })).toEqual(['new', 'old', 'open']);
    expect(ids({ completedWindow: '7d' })).toEqual(['new', 'open']);
    expect(ids({ completedWindow: 'none' })).toEqual(['open']);
    expect(ids({ completedWindow: 'current_cycle', currentCycleId: 'c1' })).toEqual(['old', 'open']);
  });
  it('groups by status type, reverses the group order, hides listed groups and adds empty groups', () => {
    const l = [{ id: 'a', number: 1, title: 'a', updatedAt: '1', statusCategory: 'started', statusId: 's1' }, { id: 'b', number: 2, title: 'b', updatedAt: '1', statusCategory: 'completed', statusId: 's2' }];
    const titles = (q) => runQuery(l, { groupBy: 'statusType', ...q }).rows.filter((r) => r.k === 'g').map((r) => r.title);
    expect(titles({})).toEqual(['In progress', 'Done']);
    expect(titles({ groupOrderDir: 'desc' })).toEqual(['Done', 'In progress']);
    expect(titles({ hiddenGroups: ['statusType:started'] })).toEqual(['Done']);
    const empty = runQuery(l, { groupBy: 'status', emptyKeys: ['s3'] }, { statuses: { s1: { name: 'S1', order: 1 }, s2: { name: 'S2', order: 2 }, s3: { name: 'S3', order: 3 } } });
    expect(empty.rows.filter((r) => r.k === 'g').map((r) => [r.title, r.count])).toEqual([['S1', 1], ['S2', 1], ['S3', 0]]);
  });
});

describe('filter keys of F07c', () => {
  const mk = (id, extra = {}) => ({ id, key: id, number: 1, title: id, teamId: 't', statusId: 's', statusCategory: 'started', priority: 0, typeId: 'x', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', ...extra });
  const A = mk('a', { relations: [{ type: 'blocked_by', id: 'b' }] }), B = mk('b', { relations: [{ type: 'blocks', id: 'a' }] });
  const G = mk('g', { relations: [{ type: 'blocked_by', id: 'gone' }, { type: 'relates', id: 'c' }] }), C = mk('c', { archivedAt: '2026-02-01', relations: [{ type: 'relates', id: 'g' }] });
  const list = [A, B, G, C];
  const ids = (rows) => rows.rows.filter((r) => r.k === 'i').map((r) => r.id).sort();
  const run = (leaf, ctx) => ids(runQuery(list, { filter: { op: 'and', children: [leaf] }, includeArchived: true, ctx }));
  it('blocked_by some, none and blocking', () => {
    expect(run({ field: 'blocked_by', op: 'some', value: [] })).toEqual(['a']);
    expect(run({ field: 'blocking', op: 'some', value: [] })).toEqual(['b']);
    expect(run({ field: 'blocked_by', op: 'none', value: [] })).toEqual(['b', 'c', 'g']);
  });
  it('a far end the viewer cannot read (missing or archived) never matches', () => {
    expect(run({ field: 'blocked_by', op: 'some', value: [] })).not.toContain('g');
    expect(run({ field: 'related_to', op: 'some', value: [] })).toEqual(['c']);
    expect(run({ field: 'related_to', op: 'none', value: [] })).toContain('g');
  });
  it('null true is none, null false is some', () => {
    expect(run({ field: 'blocked_by', op: 'null', value: true })).toEqual(run({ field: 'blocked_by', op: 'none', value: [] }));
    expect(run({ field: 'blocked_by', op: 'null', value: false })).toEqual(['a']);
  });
  it('auto_closed reads closedOrigin; a missing origin is false', () => {
    const l = [mk('x', { closedOrigin: 'auto_close' }), mk('y', { closedOrigin: 'user' }), mk('z')];
    const r = (v) => ids(runQuery(l, { filter: { op: 'and', children: [{ field: 'auto_closed', op: 'in', value: [v] }] } }));
    expect(r('true')).toEqual(['x']); expect(r('false')).toEqual(['y', 'z']);
  });
  it('added_to_cycle and release use the context', () => {
    const start = Date.parse('2026-11-18T00:00:00Z');
    const l = [mk('p', { cycleId: 'c1', cycleAddedAt: new Date(start + 86400000).toISOString() }), mk('q', { cycleId: 'c1', cycleAddedAt: new Date(start + 86400000 + 1000).toISOString() }), mk('n')];
    const r = (v) => ids(runQuery(l, { filter: { op: 'and', children: [{ field: 'added_to_cycle', op: 'in', value: [v] }] }, ctx: { cycleStarts: { c1: start } } }));
    expect(r('planned')).toEqual(['p']); expect(r('added_later')).toEqual(['q']);
    const rel = ids(runQuery(l, { filter: { op: 'and', children: [{ field: 'release', op: 'in', value: ['r1'] }] }, ctx: { releases: { r1: ['q'] } } }));
    expect(rel).toEqual(['q']);
  });
});
