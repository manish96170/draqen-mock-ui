import { describe, it, expect } from 'vitest';
import { computeFacet, seeLeaf, addSee, MAX_SEE_CHIPS } from './facets.js';

const lk = { statuses: { s1: { name: 'Todo' } }, members: { m1: 'Ada', m2: 'Bob' }, labels: { l1: 'bug', l2: 'ux' }, projects: {}, cycles: {}, types: {}, teams: { t1: 'Eng' } };
const mk = (id, o = {}) => ({ id, statusId: 's1', statusCategory: 'unstarted', priority: 2, assigneeId: 'm1', labelIds: [], teamId: 't1', ...o });

describe('facets', () => {
  const issues = [mk('a', { labelIds: ['l1', 'l2'] }), mk('b', { labelIds: ['l1'] }), mk('c', { assigneeId: null })];
  it('counts distinct issues per value, ordered by count then label', () => {
    const f = computeFacet(issues, 'label', lk);
    expect(f.values.map((v) => [v.label, v.count])).toEqual([['bug', 2], ['ux', 1]]);
    expect(f.none.count).toBe(1);
  });
  it('a multi-valued facet may add up to more than the total', () => expect(computeFacet(issues, 'label', lk).values.reduce((n, v) => n + v.count, 0)).toBe(3));
  it('assignee puts unassigned into No value, team uses the lookup', () => {
    expect(computeFacet(issues, 'assignee', lk).none.count).toBe(1);
    expect(computeFacet(issues, 'team', lk).values[0]).toMatchObject({ label: 'Eng', count: 3 });
  });
  it('cuts to the limit and sums the tail into Other as distinct issues', () => {
    const many = Array.from({ length: 5 }, (_, n) => mk(`x${n}`, { labelIds: [`l${n}`] }));
    const f = computeFacet(many, 'label', { ...lk, labels: {} }, 2);
    expect(f.values).toHaveLength(2); expect(f.other.count).toBe(3); expect(f.truncated).toBe(true);
  });
  it('one chip per facet, replaced by a new value, limited to five', () => {
    let c = addSee([], { facet: 'label', key: 'l1' });
    c = addSee(c, { facet: 'label', key: 'l2' });
    expect(c).toEqual([{ facet: 'label', key: 'l2' }]);
    const full = ['assignee', 'label', 'priority', 'project', 'team'].map((f) => ({ facet: f, key: 'k' }));
    expect(full).toHaveLength(MAX_SEE_CHIPS);
    expect(addSee(full, { facet: 'status', key: 's1' })).toBeNull();
    expect(addSee(full, { facet: 'team', key: 'k2' })).toHaveLength(5);
  });
  it('builds the filter leaf', () => {
    expect(seeLeaf('label', 'l1')).toMatchObject({ field: 'label', op: 'in', value: ['l1'] });
    expect(seeLeaf('assignee', 'none', ['m1'])).toMatchObject({ op: 'nin', value: ['m1'] });
  });
});
