import { FacetedIssues } from '../../facets/FacetedIssues.jsx';
import { Results } from './Results.jsx';

/** Results of a saved view with the Details facet panel (F07b 9.2: saved views, results). The facet scope is the view's own filter. */
export function ViewResults({ filter, display, names, entity, scope, multiTeam }) {
  if (entity !== 'issues') return <Results filter={filter} display={display} names={names} />;
  return <FacetedIssues issues={scope}>{(f) => <Results filter={[...filter, ...f.leaves]} display={display} names={names} multiTeam={multiTeam} />}</FacetedIssues>;
}
