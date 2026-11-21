import { describe, expect, it } from 'vitest';
import { evalWidget, isVisible } from './widgetData.js';
import { parseQuery, printQuery } from '../ui-kit/QueryEditor/parse.js';

const mk = (id, teamId, cat = 'started', priority = 1) => ({ id, key: id, teamId, statusId: 's', statusCategory: cat, priority, labelIds: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
const issues = [mk('a', 't-eng'), mk('b', 't-eng'), mk('c', 't-sup'), mk('d', 't-sup')];
const members = [{ id: 'm-2', teamIds: ['t-eng'] }];
const dev = { id: 'developer', kind: 'staff', memberId: 'm-2' };
const ctx = (persona) => ({ issues, worklogs: [], names: {}, global: {}, now: Date.now(), visible: (i) => isVisible(i, persona, members) });

describe('widget hidden count', () => {
  it('counts restricted issues the persona cannot see', () => {
    const r = evalWidget({ type: 'distribution', config: { groupBy: 'status', filter: [] } }, ctx(dev));
    expect(r.hidden).toBe(2);
    expect(r.data[0].value).toBe(2);
  });
  it('admin sees everything', () => expect(evalWidget({ type: 'kpi', config: { filter: [] } }, ctx({ id: 'admin', kind: 'staff' })).hidden).toBe(0));
  it('guest principals see nothing', () => expect(evalWidget({ type: 'kpi', config: { filter: [] } }, ctx({ id: 'guest', kind: 'guest' })).value).toBe(0));
});

describe('query language', () => {
  const fields = [{ id: 'status', label: 'Status', options: [{ id: 's1', label: 'Todo' }, { id: 's2', label: 'In Progress' }] }];
  it('round-trips builder and text', () => {
    const { leaves, errors } = parseQuery('-status:todo,in-progress', fields);
    expect(errors).toEqual([]);
    expect(leaves[0]).toMatchObject({ field: 'status', op: 'nin', value: ['s1', 's2'] });
    expect(printQuery(leaves, fields)).toBe('-status:todo,in-progress');
  });
  it('reports ranges for unknown fields and values', () => {
    expect(parseQuery('foo:bar status:zzz', fields).errors).toHaveLength(2);
  });
});
