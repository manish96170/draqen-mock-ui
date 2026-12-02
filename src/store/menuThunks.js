import { api } from '../mock-api/index.js';
import { entities } from './entitySlices.js';
import { updateIssue, createIssue } from './thunks.js';
import { relationPatches } from '../actions/relations.js';

/** Thunks behind the issue menu: label create, multi-issue patches with their previous values, clone with sub-issues, relation after create. */
export const createLabel = (name) => async (dispatch) => {
  const row = await api.labels.create({ name });
  dispatch(entities.labels.slice.actions.upsertOne(row));
  return row;
};

/** Apply [{id, patch}] one by one; returns [{id, patch: previous values}] for Undo. Stops on the first error (state already applied is returned in `error.applied`). */
export const patchMany = (items) => async (dispatch) => {
  const applied = [];
  try {
    for (const { id, patch } of items) { const { prev } = await dispatch(updateIssue(id, patch)); applied.push({ id, patch: Object.fromEntries(Object.keys(patch).map((k) => [k, prev[k] ?? null])) }); }
  } catch (e) { e.applied = applied; throw e; }
  return applied;
};

/** Create the copy and, when planned, its sub-issues (parents mapped to the new ids). Returns {root, rows}. */
export const cloneIssues = (plan) => async (dispatch) => {
  const root = await dispatch(createIssue(plan.input));
  const ids = new Map([[plan.sourceId, root.id]]);
  const rows = [root];
  for (const s of plan.subs) {
    const row = await dispatch(createIssue({ ...s.input, parentId: ids.get(s.parentSource) || root.id }));
    ids.set(s.sourceId, row.id); rows.push(row);
  }
  return { root, rows };
};

/** After the create dialog made `row`: write the pre-set relation from the point of view of the new issue (spec 4.5 direction table). */
export const applyCreateRelation = (row, rel) => async (dispatch, getState) => {
  const other = entities.issues.selectors.selectById(getState(), rel.issueId);
  if (!other) return [];
  if (rel.kind === 'parent') { await dispatch(updateIssue(other.id, { parentId: row.id })); return []; }
  const type = { issue: 'relates', blocked: 'blocked_by', blocking: 'blocks' }[rel.kind];
  if (!type) return [];
  const patches = relationPatches(row, other, type);
  for (const p of patches) await dispatch(updateIssue(p.id, p.patch));
  return patches;
};
