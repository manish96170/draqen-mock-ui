import { describe, it, expect } from 'vitest';
import { PERSONAS } from '../personas/personas.js';
import { canSetDefault, snapshot, applyDefault, commitDefault, scopeOf } from './displayDefault.js';

const p = (id) => PERSONAS.find((x) => x.id === id);
describe('who may set a default', () => {
  it('admins for any team, leads for their own team only', () => {
    expect(canSetDefault(p('admin'), 't-sup')).toBe(true);
    expect(canSetDefault(p('dev_lead'), 't-eng')).toBe(true);
    expect(canSetDefault(p('dev_lead'), 't-sup')).toBe(false);
    expect(canSetDefault(p('support_lead'), 't-sup')).toBe(true);
  });
  it('members, viewers, customers and guests never', () => {
    for (const id of ['developer', 'qa', 'pm', 'viewer', 'customer_admin', 'guest']) expect(canSetDefault(p(id), 't-eng')).toBe(false);
  });
});
describe('snapshot and override', () => {
  it('keeps only display keys, never URL-only keys', () => {
    const s = snapshot({ nested: 'hide', peek: 'iss-1', props: ['due'] }, { layout: 'list', groupBy: 'status', filter: [1] });
    expect(s).toEqual({ display: { nested: 'hide', props: ['due'] }, prefs: { layout: 'list', groupBy: 'status' } });
  });
  it('the default applies to keys the user did not change; own overrides win', () => {
    const base = { nested: 'all', completedWindow: '7d' };
    expect(applyDefault(base, { nested: 'hide', completedWindow: '1d' }, [])).toEqual({ nested: 'hide', completedWindow: '1d' });
    expect(applyDefault(base, { nested: 'hide', completedWindow: '1d' }, ['nested'])).toEqual({ nested: 'all', completedWindow: '1d' });
  });
});
describe('commitDefault', () => {
  const snap = { display: { nested: 'hide' }, prefs: { groupBy: 'status' } };
  it('creates the row on first write', () => {
    const r = commitDefault(undefined, snap, 0);
    expect(r.status).toBe('ok'); expect(r.entry.version).toBe(1);
  });
  it('is idempotent: the same display makes no new version', () => {
    const e = commitDefault(undefined, snap, 0).entry;
    const r = commitDefault(e, { ...snap }, 1);
    expect(r.status).toBe('same'); expect(r.entry.version).toBe(1);
  });
  it('a stale expected version is a conflict and changes nothing', () => {
    const e = { ...snap, version: 3 };
    const r = commitDefault(e, { display: { nested: 'all' }, prefs: {} }, 2);
    expect(r.status).toBe('conflict'); expect(r.entry).toBe(e);
  });
  it('scope keys differ per team and tab', () => { expect(scopeOf('t-eng')).toBe('team:t-eng:all'); expect(scopeOf('t-eng', 'active')).not.toBe(scopeOf('t-eng')); });
});
