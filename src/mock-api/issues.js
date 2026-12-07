import { mem, persist, remove } from '../data/store.js';
import { ApiError } from './errors.js';
import { call, guard, session } from './session.js';
import { outbox } from './outbox.js';

const replace = (coll, row) => {
  const i = mem[coll].findIndex((r) => r.id === row.id);
  if (i >= 0) mem[coll][i] = row; else mem[coll].push(row);
  return persist(coll, row);
};

/** Workflow gate: completing needs resolution notes (gate_failed per 12-api-conventions). */
function checkGate(issue, patch) {
  if (!patch.statusId) return;
  const status = mem.statuses.find((s) => s.id === patch.statusId);
  const team = mem.teams.find((t) => t.id === (patch.teamId || issue.teamId));
  if (!status || status.workflowId !== team.workflowId) throw new ApiError('validation_failed', 'Status is not part of this team workflow');
  const gate = mem.workflows.find((w) => w.id === team.workflowId)?.gates.find((g) => g.toCategory === status.category);
  if (!gate) return;
  guard('issue.resolve');
  const notes = 'resolution' in patch ? patch.resolution : issue.resolution;
  if (!notes || !String(notes).trim()) throw new ApiError('gate_failed', gate.message, { gate: { field: gate.requires, message: gate.message, statusId: status.id } });
}

/** Applies a queued op (replay). Returns the row or throws a conflict ApiError. */
export async function replayUpdate(op, force) {
  const cur = mem.issues.find((i) => i.id === op.issueId);
  if (!cur) throw new ApiError('not_found', 'Issue not found');
  const clash = !force && cur.updatedAt !== op.baseUpdatedAt && Object.keys(op.patch).some((k) => cur[k] !== op.base[k] && cur[k] !== op.patch[k]);
  if (clash) throw new ApiError('conflict', `Now ${Object.keys(op.patch).map((k) => `${k}=${cur[k]}`).join(', ')}`, { current: cur });
  return issuesApi.update(op.issueId, op.patch);
}

export const issuesApi = {
  list: () => call(() => mem.issues),
  get: (id) => call(() => { const r = mem.issues.find((i) => i.id === id || i.key === id); if (!r) throw new ApiError('not_found', 'Issue not found'); return r; }),
  async update(id, patch) {
    if (session.offline) {
      const cur = mem.issues.find((i) => i.id === id);
      await outbox.add({ kind: 'issue.update', issueId: id, key: cur.key, patch, base: Object.fromEntries(Object.keys(patch).map((k) => [k, cur[k]])), baseUpdatedAt: cur.updatedAt });
      return { ...cur, ...patch };
    }
    return call(() => {
      guard('issue.update');
      const cur = mem.issues.find((i) => i.id === id);
      if (!cur) throw new ApiError('not_found', 'Issue not found');
      checkGate(cur, patch);
      const next = { ...cur, ...patch, updatedAt: new Date().toISOString() };
      if (patch.statusId) next.statusCategory = mem.statuses.find((s) => s.id === patch.statusId).category;
      replace('issues', next);
      return next;
    });
  },
  async create(input) {
    return call(() => {
      guard('issue.create');
      const team = mem.teams.find((t) => t.id === input.teamId);
      const num = Math.max(0, ...mem.issues.filter((i) => i.teamId === team.id).map((i) => i.number)) + 1;
      const first = mem.statuses.filter((s) => s.workflowId === team.workflowId).sort((a, b) => a.order - b.order)[0];
      const row = { description: '', priority: 0, assigneeId: null, labelIds: [], projectId: null, cycleId: null, parentId: null, estimate: null, dueDate: null, customerId: null,
        resolution: null, subCount: 0, subDone: 0, typeId: 'ty-task', statusId: first.id, statusCategory: first.category, ...input,
        id: `iss-${Date.now().toString(36)}${num}`, key: `${team.key}-${num}`, number: num, creatorId: input.creatorId || 'm-1',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      replace('issues', row);
      return row;
    });
  },
  restore: (row) => call(() => { replace('issues', row); return row; }),
  remove: (id, { undo } = {}) => call(() => {
    if (!undo) guard('issue.delete');
    const i = mem.issues.findIndex((r) => r.id === id);
    if (i < 0) throw new ApiError('not_found', 'Issue not found');
    const [row] = mem.issues.splice(i, 1);
    remove('issues', id);
    return row;
  }),
};
