import { describe, it, expect } from 'vitest';
import SEED, { PROJECT_STATUS_CATEGORIES } from '../data/seeds/structure.js';
import { getProjectStatuses, categoryOf, nextId, forPicker, initiativesEnabled } from './structure.js';
import { eventKey } from '../keymap/eventKey.js';
import { SHORTCUTS } from '../keymap/shortcuts.js';
import { checkTeam, keyFromName } from '../pages/admin-teams/createTeam.js';
import { buildSections } from '../shell/navModel.js';
import { kv } from './kv.js';

describe('work-structure seed', () => {
  it('is off by default: no initiatives, no epics', () => {
    expect(SEED.settings.initiativesEnabled).toBe(false);
    expect(SEED.settings.epicTeams).toEqual([]);
    expect(initiativesEnabled()).toBe(false);
  });
  it('project statuses are category based with five fixed categories in order', () => {
    expect(PROJECT_STATUS_CATEGORIES.map((c) => c.id)).toEqual(['backlog', 'planned', 'started', 'completed', 'canceled']);
    for (const c of PROJECT_STATUS_CATEGORIES) expect(SEED.projectStatuses.some((s) => s.category === c.id), c.id).toBe(true);
    expect(SEED.projectStatuses.filter((s) => s.isDefault)).toHaveLength(1);
  });
  it('has a custom status inside a category (Paused in started)', () => {
    expect(categoryOf('paused')).toBe('started');
    expect(getProjectStatuses().length).toBe(6);
    expect(categoryOf('nope')).toBe('backlog');
  });
  it('the picker draws the planned category with the unstarted icon', () => {
    expect(forPicker(getProjectStatuses()).find((s) => s.id === 'planned').category).toBe('unstarted');
  });
  it('a project belongs to one initiative only', () => {
    const all = SEED.initiatives.flatMap((i) => i.projectIds);
    expect(new Set(all).size).toBe(all.length);
  });
  it('an initiative has an owner, a target date and health from its latest update', () => {
    for (const i of SEED.initiatives) { expect(i.ownerId).toBeTruthy(); expect(i.targetDate).toBeTruthy(); }
    expect(SEED.initiatives[0].updates[0].health).toBe('on_track');
  });
  it('issue templates keep one default per type and scope', () => {
    const d = SEED.issueTemplates.filter((t) => t.isDefault).map((t) => `${t.type}/${t.scope}/${t.team || ''}`);
    expect(new Set(d).size).toBe(d.length);
  });
  it('built-in project templates are read-only (Feature project, Bug bash)', () => {
    expect(SEED.projectTemplates.filter((t) => t.builtin).map((t) => t.name)).toEqual(['Feature project', 'Bug bash']);
  });
  it('notification defaults lock assigned and mention in the inbox', () => {
    expect(SEED.notifications.locked).toEqual(expect.arrayContaining(['assigned:inbox', 'mention:inbox']));
  });
  it('next id continues the numeric suffix', () => expect(nextId('it', [{ id: 'it-3' }, { id: 'it-9' }])).toBe('it-10'));
});

describe('create-team rules (ui/admin-teams.md 1b)', () => {
  const teams = [{ id: 't-eng', key: 'ENG' }, { id: 't-a', key: 'AAA', parentId: 't-eng' }, { id: 't-b', key: 'BBB', parentId: 't-a' }];
  it('derives the key from the name', () => { expect(keyFromName('Platform Engineering')).toBe('PE'); expect(keyFromName('Design')).toBe('DESIGN'); expect(keyFromName('Quality assurance team')).toBe('QAT'); });
  it('refuses a missing name, a bad key and a taken key', () => {
    expect(checkTeam({ name: '', key: 'XX', parent: '' }, teams, 25).code).toBe('name_required');
    expect(checkTeam({ name: 'X', key: 'X', parent: '' }, teams, 25).code).toBe('key_invalid');
    expect(checkTeam({ name: 'X', key: 'ENG', parent: '' }, teams, 25).code).toBe('key_taken');
  });
  it('caps the parent depth at 3 and the plan limit', () => {
    expect(checkTeam({ name: 'Deep', key: 'DEEP', parent: 't-b' }, teams, 25).code).toBe('parent_depth_exceeded');
    expect(checkTeam({ name: 'Ok', key: 'OKAY', parent: 't-a' }, teams, 25)).toBeNull();
    expect(checkTeam({ name: 'Ok', key: 'OKAY', parent: '' }, teams, 3).code).toBe('plan_limit');
  });
});

describe('navigation and keymap additions', () => {
  const sections = (initiatives) => buildSections({ teams: [], memberTeamIds: [], kind: 'staff', initiatives });
  it('Initiatives are in the workspace section only when the setting is on', () => {
    const ids = (on) => sections(on).find((s) => s.id === 'workspace').items.map((i) => i.id);
    expect(ids(false)).not.toContain('initiatives');
    expect(ids(true)).toContain('initiatives');
  });
  it('the leader chord is Mod+Shift+Space, matched by the Space code', () => {
    expect(eventKey({ key: ' ', code: 'Space', metaKey: true, shiftKey: true, altKey: false })).toBe('mod+shift+space');
    expect(SHORTCUTS.find((s) => s.action === 'composer.chord').keys).toBe('mod+shift+space');
    expect(SHORTCUTS.some((s) => /^mod\+;/.test(s.keys))).toBe(false);
  });
  it('G S, O W and G Shift+P are bound with Linear names', () => {
    const label = (k) => SHORTCUTS.find((s) => s.keys === k)?.label;
    expect(label('g s')).toBe('Go to Settings'); expect(label('o w')).toBe('Switch workspace'); expect(label('g shift+p')).toBe('Go to Usage & limits');
  });
});

describe('kv store (no localStorage)', () => {
  it('keeps values in memory and mirrors the Storage subset', () => {
    kv.setItem('a', { x: 1 }); kv.setItem('b', 'two');
    expect(kv.getItem('b')).toBe('two'); expect(kv.getItem('a')).toBe('[object Object]');
    expect(kv.getItem('missing')).toBeNull();
    kv.removeItem('a'); expect(kv.getItem('a')).toBeNull();
    expect(typeof globalThis.localStorage).toBe('undefined');
  });
});
