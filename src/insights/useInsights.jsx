import { lazy, Suspense, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { personalActions } from '../store/index.js';
import { runQuery } from '../store/queryEngine.js';
import { useHostConfig } from '../shell/hostConfig.js';

const InsightsPane = lazy(() => import('./InsightsPane.jsx'));
/**
 * View insights toggle (Shift+I) and the lazy side panel. Hidden entirely unless the host flag `issueInsights` is on (default on in the mock; DevToolbar switch).
 * The issues are the view's rows (team page, with `noChips` = {query, baseFilter, entities} to rebuild the set without the transient chips, F07b RULE-1) or `issues` (project pages).
 * `onChips(chips)` adds transient chips (click-to-filter); `scope` = {kind, id, name, issues, extraFilter} enables burn-up and flow.
 */
export function useInsights({ rows, entities, issues: given, viewKey, active, facets, onSee, onChips, noChips, scope, onOpenIssue }) {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.personal.insights.open);
  const [host] = useHostConfig();
  const on = host.issueInsights !== false;
  const issues = useMemo(() => {
    if (!open) return [];
    if (given) return given;
    if (noChips?.active) return runQuery(Object.values(entities).filter(Boolean), { ...noChips.query, groupBy: 'none', parents: undefined, collapsed: [], hiddenGroups: [], emptyKeys: undefined, filter: noChips.baseFilter }).rows.map((r) => entities[r.id]);
    return rows.filter((r) => r.k === 'i').map((r) => entities[r.id]).filter(Boolean);
  }, [open, given, rows, entities, noChips?.active, noChips?.query, noChips?.baseFilter]);
  const toggle = () => on && dispatch(personalActions.setInsights({ open: !open }));
  return {
    toggle, toolbar: on ? { open, toggle } : null,
    pane: on && open && !active ? <Suspense fallback={null}><InsightsPane issues={issues} viewKey={viewKey} scope={scope} facets={facets?.insightsPlacement ? facets : null} onSee={onSee} onChips={onChips} onOpenIssue={onOpenIssue} onClose={() => dispatch(personalActions.setInsights({ open: false }))} /></Suspense> : null,
  };
}
