import { PROPERTY_ACTIONS, PROPERTY_ROWS } from './props.jsx';
import { RELATION_ACTIONS, LINK_ACTIONS } from './rel.jsx';
import { FOLLOW_ACTIONS, PAGE_ACTIONS, MORE_ACTION } from './follow.jsx';

/** One definition per action; every surface (row, board card, peek, detail, bulk, command menu) and the keymap are generated from this list (spec 1). */
const [STATUS, PRIORITY, ASSIGN, ASSIGN_ME, DUE, LABELS, PROJECT, ESTIMATE, CYCLE] = PROPERTY_ACTIONS;
export const ACTIONS = [STATUS, PRIORITY, ASSIGN, ASSIGN_ME, DUE, LABELS, PROJECT, ESTIMATE, CYCLE, MORE_ACTION, ...RELATION_ACTIONS, ...LINK_ACTIONS, ...FOLLOW_ACTIONS, ...PAGE_ACTIONS];
export const ACTION_IDS = ACTIONS.map((a) => a.id);
export const SURFACES = ['row', 'board', 'peek', 'detail', 'bulk', 'command'];
const MENU_GROUPS = ['A', 'B', 'C', 'D', 'E', 'P'];

/** Does the action appear on this surface for this context? Detail pages leave the property pickers to the sidebar. */
const placed = (a, surface) => (surface === 'detail' ? a.surfaces.includes('detail') || (a.surfaces.includes('row') && !PROPERTY_ROWS.has(a.id)) : a.surfaces.includes(surface));
const state = (a, c) => (c.persona.kind !== 'staff' ? false : a.can(c));

/** Visible actions as [{action, disabled?}] in menu order. `can()` returns true, false (omit) or {disabled: reason}. */
export function visibleActions(surface, c) {
  return ACTIONS.filter((a) => placed(a, surface)).map((a) => ({ a, v: state(a, c) })).filter(({ v }) => v !== false && v != null).map(({ a, v }) => ({ action: a, disabled: v?.disabled }));
}

/** Kit menu items for a surface: groups separated, disabled rows keep a reason. `h` = handlers (see IssueActionsProvider). */
export function menuFor(surface, c, h) {
  const out = [];
  const vis = visibleActions(surface, c).filter(({ action }) => surface !== 'command' || action.surfaces.includes('command'));
  for (const g of MENU_GROUPS) {
    const rows = vis.filter(({ action }) => action.group === g && !(surface !== 'bulk' && surface !== 'command' && action.id === 'issue.assignMe')).map(({ action, disabled }) => {
      const it = action.item(c, h);
      return it && (disabled ? { ...it, sub: undefined, onSelect: undefined, disabled: true, reason: disabled } : it);
    }).filter(Boolean);
    if (rows.length) { if (out.length) out.push({ separator: true }); out.push(...rows); }
  }
  return out;
}

/** Flat command list for the command menu (Mod+K): submenu actions open their submenu, `flat` actions list their rows. */
export function commandsFor(c, h) {
  const out = [];
  for (const { action } of visibleActions('command', c)) {
    const it = action.item(c, h);
    if (!it) continue;
    const base = { group: c.n > 1 ? `${c.n} issues` : 'Issue actions', first: true, shortcut: it.shortcut };
    if (action.flat && it.sub) { const rows = typeof it.sub.items === 'function' ? it.sub.items('') : it.sub.items; rows.filter((r) => !r.separator && !r.heading && !r.disabled).forEach((r) => out.push({ ...base, id: `${action.id}:${r.id}`, label: r.label, shortcut: r.shortcut, run: r.onSelect })); }
    else out.push({ ...base, id: action.id, label: action.cmd || it.label, run: it.sub ? () => h.openSub(action.id) : it.onSelect });
  }
  return out;
}
