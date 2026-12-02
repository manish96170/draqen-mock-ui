import { describe, it, expect, vi, beforeEach } from 'vitest';

const rows = new Map();
vi.mock('../mock-api/index.js', () => ({ setSession: () => {}, session: {}, api: { labels: { create: async ({ name }) => ({ id: 'lb-99', name, color: '#000' }) }, issues: {
  update: async (id, patch) => { const next = { ...rows.get(id), ...patch }; rows.set(id, next); return next; },
  create: async (input) => { const row = { id: `new-${rows.size + 1}`, key: `ENG-${rows.size + 1}`, ...input }; rows.set(row.id, row); return row; } } } }));
const { getStore } = await import('./index.js');
const { patchMany, cloneIssues, applyCreateRelation, createLabel } = await import('./menuThunks.js');
const { entities } = await import('./index.js');

const put = (r) => { rows.set(r.id, r); getStore().dispatch(entities.issues.slice.actions.upsertOne(r)); };
const get = (id) => getStore().getState().issues.entities[id];
beforeEach(() => { rows.clear(); put({ id: 'a', key: 'ENG-1', title: 'A', priority: 1, labelIds: [] }); put({ id: 'b', key: 'ENG-2', title: 'B', priority: 2, labelIds: [] }); });

describe('menu thunks', () => {
  it('patchMany applies every patch and returns the previous values for Undo', async () => {
    const undo = await getStore().dispatch(patchMany([{ id: 'a', patch: { priority: 3 } }, { id: 'b', patch: { priority: 4 } }]));
    expect([get('a').priority, get('b').priority]).toEqual([3, 4]);
    expect(undo).toEqual([{ id: 'a', patch: { priority: 1 } }, { id: 'b', patch: { priority: 2 } }]);
    await getStore().dispatch(patchMany(undo));
    expect([get('a').priority, get('b').priority]).toEqual([1, 2]);
  });
  it('cloneIssues creates the root and maps sub-issue parents to the new ids', async () => {
    const plan = { sourceId: 'a', input: { title: 'Copy of A', teamId: 't' }, subs: [{ input: { title: 'kid' }, parentSource: 'a', sourceId: 'k1' }, { input: { title: 'grandkid' }, parentSource: 'k1', sourceId: 'k2' }] };
    const { root, rows: made } = await getStore().dispatch(cloneIssues(plan));
    expect(made).toHaveLength(3);
    expect(made[1].parentId).toBe(root.id); expect(made[2].parentId).toBe(made[1].id);
  });
  it('applyCreateRelation writes blocked, blocking, related and parent from the new issue', async () => {
    const fresh = { id: 'n1', key: 'ENG-9', title: 'new', labelIds: [] };
    put(fresh);
    await getStore().dispatch(applyCreateRelation(fresh, { kind: 'blocked', issueId: 'a' }));
    expect(get('n1').relations).toEqual([{ type: 'blocked_by', id: 'a' }]); expect(get('a').relations).toEqual([{ type: 'blocks', id: 'n1' }]);
    await getStore().dispatch(applyCreateRelation(get('n1'), { kind: 'blocking', issueId: 'b' }));
    expect(get('b').relations).toEqual([{ type: 'blocked_by', id: 'n1' }]);
    await getStore().dispatch(applyCreateRelation(get('n1'), { kind: 'parent', issueId: 'b' }));
    expect(get('b').parentId).toBe('n1');
  });
  it('createLabel adds the label to the store', async () => {
    const l = await getStore().dispatch(createLabel('Fresh'));
    expect(getStore().getState().labels.entities[l.id].name).toBe('Fresh');
  });
});
