import { useSelector } from 'react-redux';
import { selectIssueKeyMap } from './selectors.js';

/** Issue (by key) as read by the review pages: { id, key, title, priority, teamId, projectId, labelIds } or null. */
export function useIssueInfo(key) {
  const id = useSelector((s) => (key ? selectIssueKeyMap(s).get(key) : null));
  return useSelector((s) => (id ? s.issues.entities[id] : null)) || null;
}

/** Same, for many keys at once: Map key -> issue. */
export function useIssueMap() {
  const keys = useSelector(selectIssueKeyMap);
  const entities = useSelector((s) => s.issues.entities);
  return { get: (key) => entities[keys.get(key)] || null };
}
