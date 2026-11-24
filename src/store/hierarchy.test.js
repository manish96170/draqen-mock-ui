import { describe, it, expect } from 'vitest';
import { checkParent, epicOf, depthOf, setEpicPatch, subIssueError, epicsOn, movePlan, byIdMap, ancestors } from './hierarchy.js';

const I = (id, o = {}) => ({ id, teamId: 't-eng', typeId: 'ty-task', parentId: null, projectId: null, ...o });
const issues = [I('e1', { typeId: 'ty-epic', projectId: 'p-1' }), I('a', { parentId: 'e1' }), I('b', { parentId: 'a' }), I('c', { parentId: 'b' }), I('x', { teamId: 't-ops' }), I('loose')];
const map = byIdMap(issues);
const get = (id) => map.get(id);

describe('work hierarchy (ADR-015)', () => {
  it('finds the epic of an issue and of its sub-issues (the epic is an ancestor, not stored)', () => {
    expect(epicOf(get('a'), map).id).toBe('e1');
    expect(epicOf(get('c'), map).id).toBe('e1');
    expect(epicOf(get('loose'), map)).toBeNull();
    expect(epicOf(get('e1'), map)).toBeNull();
  });
  it('counts depth with the epic at 0', () => {
    expect(depthOf(get('e1'), map)).toBe(0); expect(depthOf(get('a'), map)).toBe(1); expect(depthOf(get('c'), map)).toBe(3); expect(depthOf(get('loose'), map)).toBe(1);
  });
  it('R7: parent and child must be in the same team', () => {
    expect(checkParent(get('loose'), get('x'), map)).toMatchObject({ ok: false, code: 'parent_cross_team' });
    expect(checkParent(get('loose'), get('a'), map).ok).toBe(true);
  });
  it('refuses cycles and a parent for an epic', () => {
    expect(checkParent(get('e1'), get('c'), map)).toMatchObject({ ok: false, code: 'parent_cycle' });
    expect(checkParent(get('a'), get('a'), map).code).toBe('parent_cycle');
    expect(checkParent(get('e1'), get('loose'), map).code).toBe('epic_has_no_parent');
  });
  it('enforces the depth cap on write only', () => {
    expect(checkParent(get('loose'), get('c'), map, { maxDepth: 2 })).toMatchObject({ ok: false, code: 'depth_exceeded' });
    expect(checkParent(get('loose'), get('c'), map, { maxDepth: 5 }).ok).toBe(true);
  });
  it('R3: the epic project is copied once, only when the issue has none', () => {
    expect(setEpicPatch(get('loose'), get('e1'))).toEqual({ patch: { parentId: 'e1', projectId: 'p-1' }, copiedProject: true });
    expect(setEpicPatch(I('has', { projectId: 'p-9' }), get('e1'))).toEqual({ patch: { parentId: 'e1' }, copiedProject: false });
  });
  it('a sub-issue needs a parent', () => {
    expect(subIssueError({ asSubIssue: true, parentId: '' }).code).toBe('parent_required');
    expect(subIssueError({ asSubIssue: true, parentId: 'a' })).toBeNull();
    expect(subIssueError({ asSubIssue: false })).toBeNull();
  });
  it('R4: epics are off unless the team switched them on', () => {
    expect(epicsOn({ key: 'ENG' }, { epicTeams: [] })).toBe(false);
    expect(epicsOn({ key: 'ENG' }, { epicTeams: ['ENG'] })).toBe(true);
  });
  it('R8: a move carries descendants, clears the parent that stays behind, keeps the project and clears the cycle', () => {
    const plan = movePlan(get('a'), 't-ops', issues);
    expect(plan.map((p) => p.id)).toEqual(['a', 'b', 'c']);
    expect(plan[0].patch).toEqual({ teamId: 't-ops', cycleId: null, parentId: null });
    expect(plan[1].patch).toEqual({ teamId: 't-ops', cycleId: null });
    expect(plan.every((p) => !('projectId' in p.patch))).toBe(true);
  });
  it('stops walking ancestors on a cycle', () => {
    const a = I('p', { parentId: 'q' }); const b = I('q', { parentId: 'p' });
    expect(ancestors(a, byIdMap([a, b])).length).toBeLessThanOrEqual(2);
  });
});
