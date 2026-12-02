/**
 * Menu context (pure): the target issues, who is asking, and the data the builders need.
 * `can(perm)` and `entitled(feature)` come from persona and plan; `opts` carries surface facts (manual sort, row position, host options).
 */
export function makeCtx({ surface = 'row', issues, data, personal, can = () => true, entitled = () => true, persona = { kind: 'staff', memberId: 'm-1' }, opts = {} }) {
  const teamIds = [...new Set(issues.map((i) => i.teamId))];
  return {
    surface, issues, n: issues.length, one: issues.length === 1 ? issues[0] : null, bulk: issues.length > 1, data, personal, can, entitled, persona,
    team: teamIds.length === 1 ? data.teams.find((t) => t.id === teamIds[0]) || null : null, teamIds,
    opts: { now: new Date(), locale: 'en', weekStart: 1, maxDepth: 5, pos: { first: false, last: false }, epicTeams: ['ENG', 'OPS'], ...opts },
  };
}
/** Common value of `fn` over the issues, or undefined when they differ. */
export const common = (issues, fn) => { const v = fn(issues[0]); return issues.every((i) => fn(i) === v) ? v : undefined; };
export const editable = (c) => c.persona.kind === 'staff' && c.can('issue.update') && c.issues.every((i) => !i.archivedAt);
export const statusesOf = (c) => (c.team ? c.data.statuses.filter((s) => s.workflowId === c.team.workflowId).sort((a, b) => a.order - b.order) : []);
export const nextCycle = (c) => c.data.cycles.filter((x) => x.state === 'upcoming').sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0] || null;
export const isMe = (c, id) => id === c.persona.memberId;
