import { patchMany, createLabel } from '../store/menuThunks.js';
import { personalActions, uiActions } from '../store/index.js';
import { convertPatch } from './issueOps.js';
import { reorderPatches } from './relations.js';
import { runAction } from './runAction.js';

/**
 * Handlers handed to the registry builders (`h`). `rt` = runtime services {dispatch, getState, toast, update, setDialog, closeMenu, setGate, bump, more, openSub, extra}.
 * Everything reads the store at call time, so the same handlers stay correct while a multi-select menu is open.
 */
export function makeHandlers(rt, ids) {
  const issues = () => ids.map((id) => rt.getState().issues.entities[id]).filter(Boolean);
  const fail = (e) => rt.toast.push({ title: e.code === 'forbidden' ? 'You do not have permission for that.' : e.message || 'Something went wrong', kind: 'error' });
  const many = async (items, title) => {
    try { const undo = await rt.dispatch(patchMany(items)); if (title) rt.toast.push({ title, undo: () => rt.dispatch(patchMany(undo)).catch(fail) }); return true; }
    catch (e) { if (e.code === 'gate_failed') rt.setGate({ items, message: e.message }); else fail(e); return false; }
  };
  const h = {
    ids, many, fail,
    set: (patch) => { const l = issues(); return l.length === 1 ? rt.update(l[0].id, patch) : many(l.map((i) => ({ id: i.id, patch })), `${l.length} issues updated`); },
    async toggleLabel(labelId, add) {
      const l = issues();
      const items = l.map((i) => ({ id: i.id, patch: { labelIds: add ? [...new Set([...(i.labelIds || []), labelId])] : (i.labelIds || []).filter((x) => x !== labelId) } }));
      l.forEach((i) => { if (!rt.session.has(i.id)) rt.session.set(i.id, i.labelIds || []); });
      await many(items);
    },
    async createLabel(name) {
      try { const l = await rt.dispatch(createLabel(name)); await h.toggleLabel(l.id, true); rt.toast.push({ title: `Label "${l.name}" created`, kind: 'success' }); } catch (e) { fail(e); }
    },
    dialog: (type, payload) => { rt.closeMenu(); rt.setDialog({ type, ids, ...payload }); },
    remind: (at) => { rt.dispatch(personalActions.setReminder({ ids, at })); rt.toast.push({ title: at ? `Reminder set for ${new Date(at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}` : 'Reminder removed', kind: 'success' }); },
    convert(kind) {
      const i = issues()[0];
      if (kind === 'subissue') return h.dialog('pickIssue', { kind: 'subOf' });
      if (kind === 'template') return h.dialog('template');
      const r = convertPatch(kind, i, { all: Object.values(rt.getState().issues.entities) });
      return r.ok ? rt.update(i.id, r.patch) : rt.toast.push({ title: r.message, kind: 'error' });
    },
    order(dir) {
      const i = issues()[0];
      const group = (rt.extra.groupIds || []).map((id) => rt.getState().issues.entities[id]).filter(Boolean);
      return many(reorderPatches(group.length ? group : [i], i.id, dir), 'Order changed');
    },
    createRelated(kind) {
      const i = issues()[0];
      const team = rt.getState().teams.entities[i.teamId];
      rt.closeMenu();
      rt.dispatch(uiActions.patch({ createOpen: true, createTemplates: false, createPrefill: { teamKey: team?.key, relation: { kind, issueId: i.id, key: i.key }, ...(kind === 'sub' ? { asSubIssue: true, parentKey: i.key } : {}) } }));
    },
    run: (id, extra) => runAction(rt, id, ids, extra),
    more: (what) => rt.more(what),
    openSub: (id) => rt.openSub(id),
  };
  return h;
}
