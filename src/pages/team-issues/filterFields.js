import { PRIORITIES } from '../../ui-kit/PriorityIcon/index.jsx';

export const FAR_END_HELP = 'An issue linked to something you cannot read does not match, even if the relation count includes it.';
const REL = (id, label) => ({ id, label, kind: 'relation', noQuick: true, options: [], help: FAR_END_HELP });

/** Fields of the filter menu (also the providers of the quick value search). `releases` come from the planning data. */
export function filterFields(refs, releases = []) {
  return [
    { id: 'status', label: 'Status', options: refs.statuses.map((s) => ({ id: s.id, label: s.name })) },
    { id: 'assignee', label: 'Assignee', options: [{ id: '', label: 'Unassigned' }, ...refs.members.map((m) => ({ id: m.id, label: m.name }))] },
    { id: 'priority', label: 'Priority', options: PRIORITIES.map((p, i) => ({ id: String(i), label: p })) },
    { id: 'label', label: 'Label', multi: true, options: refs.labels.map((l) => ({ id: l.id, label: l.name })) },
    { id: 'type', label: 'Type', options: refs.types.map((x) => ({ id: x.id, label: x.name })) },
    { id: 'team', label: 'Team', options: refs.teams.map((x) => ({ id: x.id, label: x.name })) },
    { id: 'creator', label: 'Creator', options: refs.allMembers.map((m) => ({ id: m.id, label: m.name })) },
    { id: 'project', label: 'Project', options: refs.projects.map((x) => ({ id: x.id, label: x.name })) },
    { id: 'cycle', label: 'Cycle', options: refs.cycles.map((x) => ({ id: x.id, label: x.name })) },
    { id: 'release', label: 'Release', options: releases.map((r) => ({ id: r.id, label: r.name })) },
    REL('blocked_by', 'Blocked by'), REL('blocking', 'Blocking'), REL('related_to', 'Related to'), REL('duplicate_of', 'Duplicate of'),
    { id: 'added_to_cycle', label: 'Added to cycle', noQuick: true, options: [{ id: 'planned', label: 'Planned' }, { id: 'added_later', label: 'Added later' }] },
    { id: 'auto_closed', label: 'Auto-closed', noQuick: true, options: [{ id: 'true', label: 'Yes' }, { id: 'false', label: 'No' }] },
  ];
}
