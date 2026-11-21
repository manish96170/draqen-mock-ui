import { outbox } from '../mock-api/outbox.js';
import { replayUpdate } from '../mock-api/issues.js';
import { mem } from '../data/store.js';
import { entities } from './entitySlices.js';
import { uiSlice } from './settingsSlice.js';

const show = () => (dispatch) => dispatch(uiSlice.actions.patch({ outbox: [...outbox.list()] }));
const serverRow = (id) => (dispatch) => { const r = mem.issues.find((i) => i.id === id); if (r) dispatch(entities.issues.slice.actions.upsertOne({ ...r })); };

export const loadOutbox = () => async (dispatch) => { await outbox.load(); dispatch(show()); };

/** Replays queued writes in order; conflicting ones stay in the list for the user to resolve. */
export const syncOutbox = () => async (dispatch) => {
  for (const op of outbox.list().filter((o) => o.status === 'queued')) {
    try {
      const row = await replayUpdate(op);
      await outbox.remove(op.id);
      dispatch(entities.issues.slice.actions.upsertOne({ ...row }));
    } catch (e) {
      if (e.code === 'conflict') await outbox.put({ ...op, status: 'conflict', detail: `${op.key}: ${e.message}` });
      else await outbox.put({ ...op, status: 'failed', detail: e.message });
      dispatch(serverRow(op.issueId));
    }
    dispatch(show());
  }
};

export const resolveOp = (id, pick) => async (dispatch) => {
  const op = outbox.list().find((o) => o.id === id);
  if (!op) return;
  if (pick === 'mine') dispatch(entities.issues.slice.actions.upsertOne({ ...(await replayUpdate(op, true)) }));
  else dispatch(serverRow(op.issueId));
  await outbox.remove(id);
  dispatch(show());
};

export const discardOp = (id) => async (dispatch) => {
  const op = outbox.list().find((o) => o.id === id);
  await outbox.remove(id);
  if (op) dispatch(serverRow(op.issueId));
  dispatch(show());
};

/** Review-toolbar helper: someone else edits the first queued issue while you are offline. */
export const simulateRemoteEdit = () => async () => {
  const op = outbox.list().find((o) => o.status === 'queued');
  const row = op && mem.issues.find((i) => i.id === op.issueId);
  if (!row) return;
  const other = (k) => {
    if (typeof row[k] === 'number') return (row[k] + 1) % 5;
    const pool = (k === 'statusId' ? mem.statuses.filter((x) => x.workflowId === mem.teams.find((t) => t.id === row.teamId)?.workflowId) : mem.members).map((x) => x.id);
    return pool.find((id) => id !== row[k] && id !== op.patch[k]) ?? row[k];
  };
  Object.assign(row, Object.fromEntries(Object.keys(op.patch).map((k) => [k, other(k)])), { updatedAt: new Date().toISOString() });
};
