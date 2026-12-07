import { createSelector } from '@reduxjs/toolkit';
import { entities } from './entitySlices.js';

export const sel = Object.fromEntries(Object.entries(entities).map(([k, v]) => [k, v.selectors]));

export const selectLookups = createSelector([sel.statuses.selectAll, sel.members.selectAll, sel.projects.selectAll, sel.issueTypes.selectAll, sel.cycles.selectAll, sel.teams.selectAll], (st, mem, pr, ty, cy, tm) => ({
  teams: Object.fromEntries(tm.map((t) => [t.id, t.name])),
  cycles: Object.fromEntries(cy.map((c) => [c.id, c.name])),
  statuses: Object.fromEntries(st.map((s) => [s.id, { name: s.name, order: s.order + (['triage', 'started', 'unstarted', 'backlog', 'completed', 'canceled'].indexOf(s.category) * 10), category: s.category }])),
  members: Object.fromEntries(mem.map((m) => [m.id, m.name])),
  projects: Object.fromEntries(pr.map((p) => [p.id, p.name])),
  types: Object.fromEntries(ty.map((t) => [t.id, t.name])),
}));

export const selectTeamByKey = (key) => (s) => sel.teams.selectAll(s).find((t) => t.key === key);
export const selectStatusesForTeam = (teamId) => createSelector([sel.teams.selectAll, sel.statuses.selectAll], (teams, st) => {
  const t = teams.find((x) => x.id === teamId);
  return st.filter((x) => x.workflowId === t?.workflowId).sort((a, b) => a.order - b.order);
});

/** key ("ENG-12") -> issue id map, rebuilt when the issue set changes. */
export const selectIssueKeyMap = createSelector([sel.issues.selectAll], (all) => new Map([...all.flatMap((i) => (i.oldKeys || []).map((k) => [k, i.id])), ...all.map((i) => [i.key, i.id])]));
