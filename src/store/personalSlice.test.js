import { describe, it, expect } from 'vitest';
import { personalSlice, personalActions as a, SEED, FAVORITE_LIMIT, FOLDER_LIMIT } from './personalSlice.js';

const run = (...acts) => acts.reduce((s, x) => personalSlice.reducer(s, x), structuredClone(SEED));
describe('personal slice', () => {
  it('toggles an issue favorite on and off', () => {
    const on = run(a.toggleFavorite({ type: 'issue', targetId: 'iss-9' }));
    expect(on.favorites.at(-1)).toMatchObject({ type: 'issue', targetId: 'iss-9', folderId: null });
    expect(personalSlice.reducer(on, a.toggleFavorite({ type: 'issue', targetId: 'iss-9' })).favorites.length).toBe(SEED.favorites.length);
  });
  it('stops at the favorites limit', () => {
    let s = structuredClone(SEED); s.favorites = Array.from({ length: FAVORITE_LIMIT }, (_, i) => ({ id: `fav-${i + 1}`, type: 'issue', targetId: `i${i}`, folderId: null }));
    expect(personalSlice.reducer(s, a.toggleFavorite({ type: 'issue', targetId: 'new' })).favorites).toHaveLength(FAVORITE_LIMIT);
  });
  it('creates folders with unique case-insensitive names, capped, and moves items in and out', () => {
    let s = run(a.addFolder('Plans'), a.addFolder('plans'), a.addFolder('  '));
    expect(s.folders.map((f) => f.name)).toEqual(['Release prep', 'Plans']);
    s = personalSlice.reducer(s, a.moveFavorite({ id: 'fav-1', folderId: 'fold-2' }));
    expect(s.favorites.find((f) => f.id === 'fav-1').folderId).toBe('fold-2');
    s = personalSlice.reducer(s, a.moveFavorite({ id: 'fav-1', folderId: 'nope' }));
    expect(s.favorites.find((f) => f.id === 'fav-1').folderId).toBe('fold-2');
    s = personalSlice.reducer(s, a.moveFavorite({ id: 'fav-1', folderId: null }));
    expect(s.favorites.find((f) => f.id === 'fav-1').folderId).toBeNull();
    let many = structuredClone(SEED); many.folders = Array.from({ length: FOLDER_LIMIT }, (_, i) => ({ id: `fold-${i + 1}`, name: `F${i}` }));
    expect(personalSlice.reducer(many, a.addFolder('One more')).folders).toHaveLength(FOLDER_LIMIT);
  });
  it('removing a folder returns its items to the root without deleting them', () => {
    const s = run(a.removeFolder('fold-1'));
    expect(s.folders).toEqual([]); expect(s.favorites).toHaveLength(SEED.favorites.length); expect(s.favorites.every((f) => f.folderId === null)).toBe(true);
  });
  it('renames folders and keeps the name when empty', () => {
    expect(run(a.renameFolder({ id: 'fold-1', name: 'Ship it' })).folders[0].name).toBe('Ship it');
    expect(run(a.renameFolder({ id: 'fold-1', name: ' ' })).folders[0].name).toBe('Release prep');
  });
  it('subscribes, sets and clears reminders per issue', () => {
    let s = run(a.setSubscribed({ ids: ['x', 'y'], on: true }), a.setReminder({ ids: ['x'], at: '2026-12-05T09:00:00.000Z' }));
    expect(s.subscriptions).toMatchObject({ x: true, y: true }); expect(s.reminders.x.at).toBe('2026-12-05T09:00:00.000Z');
    s = personalSlice.reducer(s, a.setSubscribed({ ids: ['x'], on: false })); s = personalSlice.reducer(s, a.setReminder({ ids: ['x'], at: null }));
    expect(s.subscriptions.x).toBeUndefined(); expect(s.reminders.x).toBeUndefined();
  });
  it('drafts, pins, hidden groups, wip and hidden columns', () => {
    let s = run(a.removeDraft('dr-1'), a.setPin({ id: 'v-ops', on: true }), a.hideGroup({ key: 'status:s1', on: true }), a.setWip({ id: 'st-1', n: 3 }), a.hideColumn({ team: 'ENG', id: 'st-2', on: true }));
    expect(s.drafts.map((d) => d.id)).toEqual(['dr-2', 'dr-3']); expect(s.pins).toEqual(['v-urgent', 'v-ops']); expect(s.hiddenGroups).toEqual({ 'status:s1': true }); expect(s.wip['st-1']).toBe(3); expect(s.hiddenColumns.ENG['st-2']).toBe(true);
    s = personalSlice.reducer(s, a.clearHiddenGroups()); s = personalSlice.reducer(s, a.setWip({ id: 'st-1', n: 0 }));
    expect(s.hiddenGroups).toEqual({}); expect(s.wip['st-1']).toBeUndefined();
  });
  it('reset restores the seed', () => expect(personalSlice.reducer(run(a.addFolder('X')), a.reset())).toEqual(SEED));
});
