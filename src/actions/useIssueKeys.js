import { useEffect, useRef } from 'react';
import { useKeymap } from '../keymap/KeymapProvider.jsx';
import { useIssueMenu } from './IssueActionsProvider.jsx';
import { KEY_ACTIONS } from './keys.js';
import { groupOf } from './groupOf.js';

const NO_SELECTION = { has: () => false, ids: new Set() };
/**
 * Registers every issue-scope shortcut for the list and the board (S, P, A, L, Shift+D, Y chords, M chords, Mod+Backspace ...). Submenu keys open the submenu on the focused row, anchored
 * to it; direct keys run on the selection when the row is selected. One mechanism for the menu, the keymap and the command menu.
 */
export function useIssueKeys({ getRow, rows = [], selection = NO_SELECTION, manualSort = false, surface = 'row', extra }) {
  const km = useKeymap();
  const { openMenu, run } = useIssueMenu();
  const live = useRef(null);
  live.current = { getRow, rows, selection, manualSort, surface, extra };
  useEffect(() => {
    const ctx = () => {
      const { getRow: gr, rows: rs, selection: sl, manualSort: ms, surface: sf } = live.current;
      const id = gr();
      if (!id) return null;
      const ids = sl.has(id) ? [...sl.ids] : [id];
      const el = document.querySelector(`[data-issue-id="${id}"]`);
      const g = groupOf(rs, id);
      return { ids, surface: sf, anchor: el ? { rect: el.getBoundingClientRect() } : { x: 240, y: 160 }, groupIds: g.ids, opts: { manualSort: ms, pos: { first: g.first, last: g.last } } };
    };
    const offs = Object.entries(KEY_ACTIONS).map(([action, spec]) => km.register(action, () => {
      const c = ctx();
      if (!c) return;
      if (spec.sub) openMenu({ ids: c.ids, surface: c.ids.length > 1 ? 'bulk' : c.surface, anchor: c.anchor, sub: spec.sub, groupIds: c.groupIds, opts: c.opts });
      else run(spec.run, c.ids, { groupIds: c.groupIds, ...live.current.extra });
    }));
    offs.push(km.register('issue.menu', () => { const c = ctx(); if (c) openMenu({ ids: c.ids, surface: c.ids.length > 1 ? 'bulk' : c.surface, anchor: c.anchor, groupIds: c.groupIds, opts: c.opts }); }));
    return () => offs.forEach((f) => f());
  }, [km, openMenu, run]);
}
