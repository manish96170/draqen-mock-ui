import { describe, it, expect } from 'vitest';
import { buildSections, filterAccess, applyLayout, moveItem, setSiblingOrder } from './navModel.js';

const teams = [{ id: 't1', key: 'ENG', name: 'Eng', color: '#000' }];
const secs = buildSections({ teams, memberTeamIds: ['t1'], kind: 'staff' });

describe('navModel', () => {
  it('filters by permission', () => {
    const s = filterAccess(secs, { can: (p) => p !== 'customers.view' });
    expect(s.find((x) => x.id === 'workspace').items.some((i) => i.id === 'customers')).toBe(false);
  });
  it('hides but never hides locked items', () => {
    const s = applyLayout(secs, { hidden: ['inbox', 'my'] });
    const ids = s[0].items.map((i) => i.id);
    expect(ids).toContain('inbox'); expect(ids).not.toContain('my');
  });
  it('reorders siblings', () => {
    const order = moveItem(secs, [], 'my', -1);
    expect(applyLayout(secs, { order })[0].items[0].id).toBe('my');
  });
  it('sets a sibling order (drag result)', () => {
    const order = setSiblingOrder(secs, [], ['my', 'inbox']);
    expect(applyLayout(secs, { order })[0].items.map((i) => i.id)).toEqual(['my', 'inbox', 'drafts']);
  });
  it('customer shell has no team items', () => expect(buildSections({ teams, memberTeamIds: [], kind: 'customer' })[0].items.length).toBe(3));
});
