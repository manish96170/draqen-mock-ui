import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { sel } from './selectors.js';

/** Reference lists used by pickers (stable arrays from the entity adapters). */
export function useRefs(teamId) {
  const teams = useSelector(sel.teams.selectAll);
  const allStatuses = useSelector(sel.statuses.selectAll);
  const members = useSelector(sel.members.selectAll);
  const labels = useSelector(sel.labels.selectAll);
  const projects = useSelector(sel.projects.selectAll);
  const cycles = useSelector(sel.cycles.selectAll);
  const types = useSelector(sel.issueTypes.selectAll);
  const statuses = useMemo(() => {
    const wf = teams.find((t) => t.id === teamId)?.workflowId;
    return allStatuses.filter((s) => s.workflowId === wf).sort((a, b) => a.order - b.order);
  }, [teams, allStatuses, teamId]);
  const teamMembers = useMemo(() => members.filter((m) => !teamId || m.teamIds.includes(teamId)), [members, teamId]);
  return { teams, statuses, allStatuses, members: teamMembers, allMembers: members, labels, projects, cycles, types };
}
