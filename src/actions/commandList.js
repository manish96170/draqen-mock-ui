import { commandsFor } from './registry/index.js';
import { ctxFromState } from './stateCtx.js';

/**
 * Command-menu entries for the focused row, the open issue or the selection (lazy module). Rows without a submenu run directly; submenu actions open that submenu.
 * `req` = {run(id, ids, extra), dialog(kind, ids, payload), openMenu(m)}.
 */
export function buildCommands({ ids, state, caps, req, anchor }) {
  const c = ctxFromState(state, caps, ids, 'command');
  const h = {
    run: (id) => req.run(id, ids), dialog: (type, payload) => req.dialog(type, ids, payload), createRelated: (k) => req.run(`rel.${k}`, ids), convert: (k) => req.run(`conv.${k}`, ids),
    order: (d) => req.run(`order.${d}`, ids), openSub: (id) => req.openMenu({ ids, surface: 'command', sub: id, anchor: anchor || { x: Math.round(innerWidth / 3), y: 140 } }),
    set: () => {}, remind: () => {}, toggleLabel: () => {}, createLabel: () => {}, removeRelation: () => {}, more: () => {},
  };
  return commandsFor(c, h).map((x) => ({ ...x, pill: ids.length > 1 ? `${ids.length} issues` : undefined }));
}
