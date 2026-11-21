import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { evalWidget, isVisible } from '../../store/widgetData.js';
import { personaById } from '../../personas/index.js';
import { useViewFields } from '../../store/useViewFields.js';

/** Evaluate every widget with the viewer's permissions; `stamp` forces a refresh tick. */
export function useDashboardData(widgets, global, stamp) {
  const issues = useSelector(sel.issues.selectAll);
  const members = useSelector(sel.members.selectAll);
  const worklogs = useSelector(sel.worklogs.selectAll);
  const persona = personaById(useSelector((s) => s.settings.persona));
  const { names } = useViewFields();
  const ctx = useMemo(() => ({ issues, worklogs, names, global, now: Date.now(), visible: (i) => isVisible(i, persona, members) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [global, issues, persona.id, stamp]);
  const results = useMemo(() => Object.fromEntries(widgets.map((w) => [w.id, evalWidget(w, ctx)])), [widgets, ctx]);
  return { results, evalOne: (w) => evalWidget(w, ctx) };
}
