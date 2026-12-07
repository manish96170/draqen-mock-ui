import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { FacetedIssues } from '../../facets/FacetedIssues.jsx';
import { matchAst } from '../../store/queryEngine.js';
import { Results } from './Results.jsx';

/** Results of a saved view with the Details facet panel (F07b 9.2: saved views, results). The facet scope is the view's own filter. */
export function ViewResults({ filter, display, names, entity }) {
  const ent = useSelector((s) => s.issues.entities);
  const ast = useMemo(() => (filter.length ? { op: 'and', children: filter } : null), [filter]);
  const scope = useMemo(() => Object.values(ent).filter((i) => i && !i.archivedAt && (display.showSub || !i.parentId) && matchAst(i, ast)), [ent, ast, display.showSub]);
  if (entity !== 'issues') return <Results filter={filter} display={display} names={names} />;
  return <FacetedIssues issues={scope}>{(f) => <Results filter={[...filter, ...f.leaves]} display={display} names={names} />}</FacetedIssues>;
}
