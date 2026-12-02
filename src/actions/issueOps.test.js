import { describe, it, expect } from 'vitest';
import { buildClone, convertPatch, convertRows, movePreview, mapStatus, defaultStatus, CLONE_DEFAULTS, MAX_CLONE_SUBS } from './issueOps.js';
import { relationPatches, removeRelationPatches, wouldCycle, reorderPatches, suggestLabels, INVERSE } from './relations.js';
import { configOf, estimateRows, parseEstimate, estimateLabel } from './teamConfig.js';
import { STATUSES } from '../data/seed/workflow.js';

const eng = { id: 't-eng', key: 'ENG', workflowId: 'wf-software' };
const dsn = { id: 't-dsn', key: 'DSN', workflowId: 'wf-simple' };
const sup = { id: 't-sup', key: 'SUP', workflowId: 'wf-support' };
const mk = (n, o = {}) => ({ id: `i${n}`, key: `ENG-${n}`, number: n, teamId: 't-eng', title: `Issue ${n}`, description: '<p>d</p>', typeId: 'ty-task', priority: 2, estimate: 3, labelIds: ['lb-1'], projectId: 'p-1',
  cycleId: 'cy-2', assigneeId: 'm-2', dueDate: '2026-12-20', statusId: 'st-software-4', statusCategory: 'started', parentId: null, ...o });
const projects = [{ id: 'p-1', teamIds: ['t-eng', 't-dsn'] }];

describe('buildClone (Make a copy)', () => {
  const src = mk(1);
  it('applies the spec defaults: no cycle, no assignee, no sub-issues, relates to original, default status', () => {
    const { input, subs } = buildClone(src, {}, { team: eng, statuses: STATUSES, projects });
    expect(input).toMatchObject({ title: 'Copy of Issue 1', cycleId: null, assigneeId: null, dueDate: '2026-12-20', projectId: 'p-1', labelIds: ['lb-1'], statusId: 'st-software-2', clonedFrom: 'i1' });
    expect(input.relations).toEqual([{ type: 'relates', id: 'i1' }]);
    expect(subs).toEqual([]);
    expect(CLONE_DEFAULTS.cycle).toBe(false);
  });
  it('keeps cycle and assignee when asked and drops the relation when unchecked', () => {
    const { input } = buildClone(src, { cycle: true, assignees: true, relation: false }, { team: eng, statuses: STATUSES, projects, cycles: [{ id: 'cy-2' }] });
    expect(input).toMatchObject({ cycleId: 'cy-2', assigneeId: 'm-2' });
    expect(input.relations).toBeUndefined();
  });
  it('skips fields that do not exist in another team and counts them', () => {
    const { input, skipped } = buildClone(mk(1, { projectId: 'p-9' }), {}, { team: dsn, statuses: STATUSES, projects: [{ id: 'p-9', teamIds: ['t-eng'] }] });
    expect(input.projectId).toBeNull(); expect(skipped.fields).toBe(1); expect(input.teamId).toBe('t-dsn'); expect(input.statusId).toBe('st-simple-1');
  });
  it('copies the sub-issue tree on request and refuses more than the cap', () => {
    const all = [src, mk(2, { parentId: 'i1' }), mk(3, { parentId: 'i2' })];
    const r = buildClone(src, { subIssues: true }, { team: eng, statuses: STATUSES, projects, all });
    expect(r.subs.map((s) => [s.sourceId, s.parentSource])).toEqual([['i2', 'i1'], ['i3', 'i2']]);
    const many = [src, ...Array.from({ length: MAX_CLONE_SUBS + 1 }, (_, i) => mk(i + 10, { parentId: 'i1' }))];
    expect(buildClone(src, { subIssues: true }, { team: eng, statuses: STATUSES, projects, all: many }).error.code).toBe('limit_exceeded');
  });
  it('never copies a completed status', () => expect(defaultStatus(STATUSES, eng).category).not.toBe('completed'));
});

describe('convert', () => {
  const parent = mk(5, { typeId: 'ty-epic' });
  it('sub-issue of: same team only, no cycles', () => {
    const all = [mk(1), parent, mk(7, { teamId: 't-dsn' })];
    expect(convertPatch('subissue', all[0], { parent, all })).toEqual({ ok: true, patch: { parentId: 'i5' } });
    expect(convertPatch('subissue', all[0], { parent: all[2], all }).ok).toBe(false);
    expect(convertPatch('subissue', all[0], { all }).ok).toBe(false);
  });
  it('epic and issue conversions', () => {
    expect(convertPatch('epic', mk(1, { parentId: 'i9' }))).toEqual({ ok: true, patch: { typeId: 'ty-epic', parentId: null } });
    expect(convertPatch('epic', parent).ok).toBe(false);
    expect(convertPatch('issue', mk(1, { parentId: 'i9' })).patch).toEqual({ parentId: null });
    expect(convertPatch('issue', mk(1)).ok).toBe(false);
  });
  it('lists only the applicable rows', () => {
    expect(convertRows(mk(1), { epicType: true }).map((r) => r.id)).toEqual(['subissue', 'epic', 'template']);
    expect(convertRows(mk(1, { parentId: 'x' }), { epicType: false }).map((r) => r.id)).toEqual(['subissue', 'issue', 'template']);
    expect(convertRows(parent, { epicType: true }).map((r) => r.id)).toEqual(['template']);
  });
});

describe('move to team', () => {
  const all = [mk(1), mk(2, { parentId: 'i1' }), mk(3), { ...mk(1), id: 'd1', key: 'DSN-4', number: 4, teamId: 't-dsn' }];
  it('moves the family, allocates new numbers, clears cycle, keeps old key as alias', () => {
    const r = movePreview(all[0], dsn, { statuses: STATUSES, all });
    expect(r.count).toBe(2);
    expect(r.patches[0].patch).toMatchObject({ teamId: 't-dsn', cycleId: null, key: 'DSN-5', number: 5, oldKeys: ['ENG-1'], statusId: 'st-simple-3' });
    expect(r.patches[1].patch.key).toBe('DSN-6');
    expect(r.cleared.cycle).toBe(true);
  });
  it('clears the parent link when the parent stays behind', () => {
    const r = movePreview(all[1], dsn, { statuses: STATUSES, all });
    expect(r.patches[0].patch.parentId).toBeNull(); expect(r.cleared.parent).toBe(true);
  });
  it('maps status by category then name and reports unmapped ones', () => {
    expect(mapStatus(STATUSES.find((s) => s.id === 'st-software-4'), dsn, STATUSES).name).toBe('In Progress');
    expect(mapStatus(STATUSES.find((s) => s.id === 'st-software-1'), sup, STATUSES)?.category).toBe('triage');
    const tri = mk(1, { statusId: 'st-software-1', statusCategory: 'triage' });
    const r = movePreview(tri, dsn, { statuses: STATUSES, all: [tri] });
    expect(r.unmappedStatus).toBe(1);
  });
});

describe('relations', () => {
  const a = mk(1), b = mk(2);
  it('writes both directions and replaces a previous relation of the pair', () => {
    const [pa, pb] = relationPatches(a, b, 'blocks');
    expect(pa.patch.relations).toEqual([{ type: 'blocks', id: 'i2' }]); expect(pb.patch.relations).toEqual([{ type: 'blocked_by', id: 'i1' }]);
    const again = relationPatches({ ...a, ...pa.patch }, { ...b, ...pb.patch }, 'relates');
    expect(again[0].patch.relations).toEqual([{ type: 'relates', id: 'i2' }]);
    expect(INVERSE.duplicate).toBe('duplicated_by');
  });
  it('removes both sides', () => expect(removeRelationPatches({ ...a, relations: [{ type: 'relates', id: 'i2' }] }, b).map((p) => p.patch.relations)).toEqual([[], []]));
  it('detects blocking cycles', () => {
    const all = [{ ...a, relations: [{ type: 'blocks', id: 'i2' }] }, { ...b, relations: [{ type: 'blocks', id: 'i3' }] }, mk(3)];
    expect(wouldCycle(all, 'i3', 'i1', 'blocks')).toBe(true);
    expect(wouldCycle(all, 'i1', 'i3', 'blocks')).toBe(false);
    expect(wouldCycle(all, 'i3', 'i1', 'relates')).toBe(false);
  });
});

describe('manual order', () => {
  const g = [mk(1), mk(2), mk(3)];
  it('swaps with the neighbour', () => expect(reorderPatches(g, 'i2', 'up')).toEqual([{ id: 'i2', patch: { order: 1 } }, { id: 'i1', patch: { order: 2 } }]));
  it('moves to the top and bottom', () => {
    expect(reorderPatches(g, 'i3', 'top')[0].patch.order).toBe(0);
    expect(reorderPatches(g, 'i1', 'bottom')[0].patch.order).toBe(4);
  });
  it('does nothing at the edges', () => { expect(reorderPatches(g, 'i1', 'up')).toEqual([]); expect(reorderPatches(g, 'i3', 'down')).toEqual([]); expect(reorderPatches(g, 'i1', 'top')).toEqual([]); });
});

describe('label suggestions and estimate scales', () => {
  const labels = [{ id: 'lb-1' }, { id: 'lb-2' }, { id: 'lb-3' }];
  it('suggests labels of similar same-team titles, not applied ones, none for short titles', () => {
    const all = [mk(1, { title: 'Fix checkout flow', labelIds: [] }), mk(2, { title: 'Checkout flow crash', labelIds: ['lb-2'] }), mk(3, { title: 'Checkout page', labelIds: ['lb-3', 'lb-2'] }), mk(4, { title: 'Checkout flow', teamId: 't-dsn', labelIds: ['lb-1'] })];
    expect(suggestLabels(all[0], all, labels).map((l) => l.id)).toEqual(['lb-2', 'lb-3']);
    expect(suggestLabels({ ...all[0], title: 'ab' }, all, labels)).toEqual([]);
  });
  it('estimate rows follow the team scale and the none scale has no rows', () => {
    expect(configOf({ key: 'ENG' }).scale).toBe('points'); expect(configOf({ key: 'SUP' }).scale).toBe('none');
    expect(estimateRows('none')).toEqual([]);
    expect(estimateRows('tshirt').map((r) => r.label)).toEqual(['XS', 'S', 'M', 'L', 'XL']);
    expect(estimateRows('fibonacci').at(-1).value).toBe(21);
    expect(estimateLabel('tshirt', 3)).toBe('M'); expect(estimateLabel('hours', 0.5)).toBe('0.5 h');
  });
  it('parses typed estimates by step and max', () => {
    expect(parseEstimate('points', '3')).toBe(3); expect(parseEstimate('points', '0.5')).toBe(0.5); expect(parseEstimate('points', '0.3')).toBeNull(); expect(parseEstimate('points', '1001')).toBeNull();
    expect(parseEstimate('hours', '0.25')).toBe(0.25); expect(parseEstimate('tshirt', '3')).toBeNull(); expect(parseEstimate('points', '')).toBeNull();
  });
});
