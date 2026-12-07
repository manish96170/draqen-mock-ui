import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { useVD } from '../../store/viewsDashboards.js';
import { useIssueQuery } from '../../store/useIssueQuery.js';
import { useListState } from './useListState.js';
import { parentLabels } from '../../store/groupDrop.js';
import { useSelection } from './useSelection.js';
import { useDisplayDefault } from '../../store/useDisplayDefault.js';

/** Everything the team issues page reads: personal display state, the list state and its query result, the selection. */
export function useTeamList(team, refs, view) {
  const personal0 = useSelector((s) => s.personal);
  const dd = useDisplayDefault(team?.id, view);
  const personal = useMemo(() => ({ ...personal0, display: dd.display }), [personal0, dd.display]);
  const cycles = useSelector(sel.cycles.selectAll);
  const { views } = useVD();
  const saved = views.find((v) => v.id === view);
  const hidden = useMemo(() => Object.keys(personal.hiddenGroups), [personal.hiddenGroups]);
  const emptyKeys = useMemo(() => refs.statuses.map((s) => s.id), [refs.statuses]);
  const entities = useSelector((st) => st.issues.entities);
  const parents = useMemo(() => parentLabels(Object.values(entities).filter((i) => i && i.teamId === team?.id), entities), [entities, team?.id]);
  const state = useListState(team?.id, view, { display: personal.display, hidden, emptyKeys, currentCycleId: cycles.find((c) => c.state === 'current')?.id, saved, parents, dd });
  const result = useIssueQuery(state.query);
  const issueIds = useMemo(() => result.rows.filter((r) => r.k === 'i').map((r) => r.id), [result.rows]);
  const selection = useSelection(issueIds);
  return { dd, personal, state, result, issueIds, selection, hidden };
}
