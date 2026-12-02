import { useCallback } from 'react';
import { useIssueMenu } from '../../actions/IssueActionsProvider.jsx';
import { groupOf } from '../../actions/groupOf.js';

/** Opens the issue menu for a row (right-click, hover More, keyboard): acts on the selection when the row is part of it, else on the row alone. */
export function useRowMenu({ rows, selection, manualSort, surface = 'row' }) {
  const { openMenu } = useIssueMenu();
  const idsFor = useCallback((id) => (selection.has(id) ? [...selection.ids] : [id]), [selection]);
  const open = useCallback((id, anchor, sub) => {
    const ids = idsFor(id);
    const g = groupOf(rows, id);
    openMenu({ ids, surface: ids.length > 1 ? 'bulk' : surface, anchor, sub, groupIds: g.ids, opts: { manualSort, pos: { first: g.first, last: g.last } } });
  }, [idsFor, rows, manualSort, surface, openMenu]);
  return { open, idsFor };
}
