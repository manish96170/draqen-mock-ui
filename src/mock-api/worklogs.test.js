import { describe, it, expect, beforeAll } from 'vitest';
import 'fake-indexeddb/auto';
import { api, setSession } from './index.js';
import { mem } from '../data/store.js';

beforeAll(async () => { await api.bootstrap(300, { reset: true }); });

describe('worklog write path (manual entry and timer stop share it)', () => {
  const base = () => ({ issueId: mem.issues[0].id, seconds: 90, startedAt: Date.UTC(2026, 11, 7, 23, 0), startedOn: '2026-12-07' });
  it('creates one row with L2 origin fields from a timer and from manual entry', async () => {
    setSession({ personaId: 'developer', latency: 0, offline: false });
    const n = mem.worklogs.length;
    const a = await api.worklogs.create({ ...base(), originSource: 'timer', timerId: 'tm-1', description: 'x', billable: false });
    const b = await api.worklogs.create({ ...base(), originSource: 'manual' });
    expect(mem.worklogs.length).toBe(n + 2);
    expect(a).toMatchObject({ seconds: 90, minutes: 2, startedOn: '2026-12-07', origin: 'native', originSource: 'timer', timerId: 'tm-1', billable: false, memberId: 'm-2', pendingSync: false });
    expect(b.originSource).toBe('manual');
  });
  it('rejects bounds, unknown issues and personas without worklog.create', async () => {
    setSession({ personaId: 'developer', latency: 0 });
    await expect(api.worklogs.create({ ...base(), seconds: 0 })).rejects.toMatchObject({ code: 'validation_failed' });
    await expect(api.worklogs.create({ ...base(), seconds: 604801 })).rejects.toMatchObject({ code: 'validation_failed' });
    await expect(api.worklogs.create({ ...base(), issueId: 'nope' })).rejects.toMatchObject({ code: 'not_found' });
    setSession({ personaId: 'viewer', latency: 0 });
    await expect(api.worklogs.create(base())).rejects.toMatchObject({ code: 'forbidden' });
  });
  it('marks writes made offline as pending and syncs them later', async () => {
    setSession({ personaId: 'developer', latency: 0, offline: true });
    const w = await api.worklogs.create(base());
    expect(w.pendingSync).toBe(true);
    setSession({ offline: false });
    await api.worklogs.markSynced([w.id]);
    expect(mem.worklogs.find((x) => x.id === w.id).pendingSync).toBe(false);
  });
  it('edits a worklog and keeps minutes in step with seconds', async () => {
    setSession({ personaId: 'developer', latency: 0 });
    const w = await api.worklogs.create(base());
    const u = await api.worklogs.update(w.id, { seconds: 600, description: 'y' });
    expect(u).toMatchObject({ seconds: 600, minutes: 10, description: 'y' });
  });
});
