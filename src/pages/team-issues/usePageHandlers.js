import { useDispatch } from 'react-redux';
import { personalActions, uiActions } from '../../store/index.js';

const FIELD = { status: 'statusId', assignee: 'assigneeId', priority: 'priority', project: 'projectId' };
/** Group header and board column callbacks of the team issues page (spec issue-list-surfaces 3.2, 3.3). */
export function usePageHandlers({ team, rows, state, selection }) {
  const dispatch = useDispatch();
  const create = (prefill) => dispatch(uiActions.patch({ createOpen: true, createTemplates: false, createPrefill: { teamKey: team?.key, ...prefill } }));
  const groupIds = (row) => { const at = rows.indexOf(row); const ids = []; for (let i = at + 1; i < rows.length && rows[i].k === 'i'; i++) ids.push(rows[i].id); return ids; };
  const onGroupAdd = (row) => { const f = FIELD[row.field]; create(f ? { [f]: row.field === 'priority' ? Number(row.value) : row.value || null } : {}); };
  const onGroupAction = (a, row) => {
    if (a === 'collapse') state.toggleGroup(row.key);
    else if (a === 'collapseAll') state.setCollapsed(rows.filter((r) => r.k === 'g').map((r) => r.key));
    else if (a === 'select') selection.addMany(groupIds(row));
    else if (a === 'hide') dispatch(personalActions.hideGroup({ key: row.key, on: true }));
  };
  return { create, onGroupAdd, onGroupAction, groupIds };
}
