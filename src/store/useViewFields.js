import { useMemo } from 'react';
import { PRIORITIES } from '../ui-kit/PriorityIcon/index.jsx';
import { useRefs } from './useRefs.js';

/** Filter fields (FilterBuilder / QueryEditor shape) and id->name lookups for views and dashboards. */
export function useViewFields() {
  const refs = useRefs(null);
  return useMemo(() => {
    const fields = [
      { id: 'status', label: 'Status', options: refs.allStatuses.filter((s, i, a) => a.findIndex((x) => x.name === s.name) === i).map((s) => ({ id: s.id, label: s.name })) },
      { id: 'statusCategory', label: 'Status category', options: ['triage', 'backlog', 'unstarted', 'started', 'completed', 'canceled'].map((c) => ({ id: c, label: c })) },
      { id: 'assignee', label: 'Assignee', options: [{ id: '', label: 'Unassigned' }, ...refs.allMembers.map((m) => ({ id: m.id, label: m.name }))] },
      { id: 'priority', label: 'Priority', options: PRIORITIES.map((p, i) => ({ id: String(i), label: p })) },
      { id: 'label', label: 'Label', options: refs.labels.map((l) => ({ id: l.id, label: l.name })) },
      { id: 'type', label: 'Type', options: refs.types.map((x) => ({ id: x.id, label: x.name })) },
      { id: 'team', label: 'Team', options: refs.teams.map((x) => ({ id: x.id, label: x.name })) },
      { id: 'project', label: 'Project', options: refs.projects.map((x) => ({ id: x.id, label: x.name })) },
    ];
    const names = { assignee: Object.fromEntries(refs.allMembers.map((m) => [m.id, m.name])), team: Object.fromEntries(refs.teams.map((x) => [x.id, x.name])),
      status: Object.fromEntries(refs.allStatuses.map((s) => [s.id, s.name])), priority: Object.fromEntries(PRIORITIES.map((p, i) => [String(i), p])),
      project: Object.fromEntries(refs.projects.map((x) => [x.id, x.name])), type: Object.fromEntries(refs.types.map((x) => [x.id, x.name])) };
    return { fields, names, refs };
  }, [refs]);
}
