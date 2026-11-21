import { api } from '../mock-api/index.js';
import { entities, COLLECTION_NAMES } from './entitySlices.js';
import { uiSlice } from './settingsSlice.js';
import { queryClient } from './queryClient.js';
import { resetPersistentState } from './usePersistentState.js';

/** Load (or regenerate) data and fill every entity slice. */
export const bootstrapData = ({ reset = false } = {}) => async (dispatch, getState) => {
  if (reset) resetPersistentState();
  dispatch(uiSlice.actions.patch({ status: 'loading' }));
  const t0 = performance.now();
  const mem = await api.bootstrap(getState().settings.scale, { reset });
  for (const n of COLLECTION_NAMES) dispatch(entities[n].slice.actions.setAll(n === 'issues' ? mem[n].map((r) => ({ ...r })) : mem[n]));
  dispatch(uiSlice.actions.patch({ status: 'ready', dataMs: Math.round(performance.now() - t0) }));
};

const A = entities.issues.slice.actions;

/** Optimistic update; rolls back and rethrows (ApiError: gate_failed / forbidden / ...). */
export const updateIssue = (id, patch) => async (dispatch, getState) => {
  const prev = entities.issues.selectors.selectById(getState(), id);
  dispatch(A.upsertOne({ ...prev, ...patch }));
  try {
    const next = await api.issues.update(id, patch);
    dispatch(A.upsertOne(next));
    return { prev, next };
  } catch (e) {
    dispatch(A.upsertOne(prev));
    throw e;
  }
};

export const createIssue = (input) => async (dispatch) => {
  const row = await api.issues.create(input);
  dispatch(A.upsertOne(row));
  return row;
};

export const deleteIssue = (id, opts) => async (dispatch, getState) => {
  const prev = entities.issues.selectors.selectById(getState(), id);
  dispatch(A.removeOne(id));
  try { await api.issues.remove(id, opts); return prev; } catch (e) { dispatch(A.upsertOne(prev)); throw e; }
};

export const restoreIssue = (row) => async (dispatch) => { await api.issues.restore(row); dispatch(A.upsertOne(row)); };

export { queryClient };
