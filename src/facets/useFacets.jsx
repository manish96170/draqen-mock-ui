import { lazy, Suspense, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { personalActions } from '../store/index.js';
import { selectLookups, sel } from '../store/selectors.js';
import { matchAst } from '../store/queryEngine.js';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { useHostConfig } from '../shell/hostConfig.js';

const FacetSide = lazy(() => import('./FacetSide.jsx'));
/**
 * Facet counts for an issue list host (F07b): the team issues page passes `teamId` + `baseFilter`, project, cycle and saved-view pages pass `issues`. Counts cover the view and the user's filters but NOT the transient "See issues" chips (RULE-1),
 * so a chosen value's count equals the list size when it is the only chip. Mock: computed locally over the team's issues (the local-complete source of the spec).
 * Placement hiding is a host setting, never a permission: `side` (view side panel) and `insights` (Insights panel) default to on.
 */
const PRESENT = { assignee: (i) => [i.assigneeId], project: (i) => [i.projectId], cycle: (i) => [i.cycleId], label: (i) => i.labelIds || [], status: (i) => [i.statusId], team: (i) => [i.teamId] };
export function useFacets({ teamId, baseFilter, entities, issues: given, addSee, ctx }) {
  const toast = useToast();
  const dispatch = useDispatch();
  const open = useSelector((s) => s.personal.facets.open);
  const [host] = useHostConfig();
  const lk0 = useSelector(selectLookups);
  const teams = useSelector(sel.teams.selectAll);
  const labels = useSelector((s) => s.labels.entities);
  const lk = useMemo(() => ({ ...lk0, teams: Object.fromEntries(teams.map((t) => [t.id, t.name])), labels: Object.fromEntries(Object.values(labels).map((l) => [l.id, l.name])) }), [lk0, teams, labels]);
  const issues = useMemo(() => given || Object.values(entities).filter((i) => i && i.teamId === teamId && !i.archivedAt && matchAst(i, baseFilter, { ...ctx, issue: (id) => entities[id] })), [given, entities, teamId, baseFilter, ctx]);
  const side = host.facetsSidePanel !== false;
  const onSee = (facet, key, label) => {
    const present = key === 'none' ? [...new Set(issues.flatMap(PRESENT[facet] || (() => [])).filter(Boolean))] : [];
    if (!addSee({ facet, key, present, label })) toast.push({ title: 'At most 5 "See issues" chips', kind: 'warning' });
  };
  return {
    onSee, lk, issues, insightsPlacement: host.facetsInsights !== false,
    toolbar: side ? { open, toggle: () => dispatch(personalActions.setFacets({ open: !open })) } : null,
    pane: (onSee) => (side && open ? <Suspense fallback={null}><FacetSide issues={issues} lk={lk} onSee={onSee} onClose={() => dispatch(personalActions.setFacets({ open: false }))} /></Suspense> : null),
  };
}
