import { describe, it, expect, beforeAll } from 'vitest';
import 'fake-indexeddb/auto';
import { api, setSession } from './index.js';
import { mem } from '../data/store.js';

beforeAll(async () => { await api.bootstrap(300, { reset: true }); });

describe('mock api', () => {
  it('rejects completing without resolution (gate_failed)', async () => {
    const issue = mem.issues.find((i) => i.teamId === 't-eng' && i.statusCategory === 'started');
    const done = mem.statuses.find((s) => s.workflowId === 'wf-software' && s.category === 'completed');
    setSession({ personaId: 'admin', latency: 0 });
    await expect(api.issues.update(issue.id, { statusId: done.id })).rejects.toMatchObject({ code: 'gate_failed' });
    const ok = await api.issues.update(issue.id, { statusId: done.id, resolution: 'Fixed' });
    expect(ok.statusCategory).toBe('completed');
  });
  it('enforces persona permissions', async () => {
    setSession({ personaId: 'viewer', latency: 0 });
    await expect(api.issues.update(mem.issues[0].id, { priority: 1 })).rejects.toMatchObject({ code: 'forbidden' });
  });
  it('hides internal comments from customers', async () => {
    setSession({ personaId: 'customer_user', latency: 0 });
    const withInternal = mem.comments.find((c) => c.internal).issueId;
    const list = await api.comments.list(withInternal);
    expect(list.every((c) => !c.internal)).toBe(true);
  });
});
