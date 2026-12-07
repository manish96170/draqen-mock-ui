import { lazy, Suspense, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { personalActions } from '../../store/index.js';
import { useHostConfig } from '../../shell/hostConfig.js';

const InsightsPane = lazy(() => import('./InsightsPane.jsx'));
/** View insights toggle (Shift+I) and the lazy side panel. Hidden entirely unless the host flag `issueInsights` is on (default on in the mock; DevToolbar switch). */
export function useInsights({ rows, entities, viewKey, active, facets, onSee }) {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.personal.insights.open);
  const [host] = useHostConfig();
  const on = host.issueInsights !== false;
  const issues = useMemo(() => (open ? rows.filter((r) => r.k === 'i').map((r) => entities[r.id]).filter(Boolean) : []), [open, rows, entities]);
  const toggle = () => on && dispatch(personalActions.setInsights({ open: !open }));
  return {
    toggle, toolbar: on ? { open, toggle } : null,
    pane: on && open && !active ? <Suspense fallback={null}><InsightsPane issues={issues} viewKey={viewKey} facets={facets?.insightsPlacement ? facets : null} onSee={onSee} onClose={() => dispatch(personalActions.setInsights({ open: false }))} /></Suspense> : null,
  };
}
