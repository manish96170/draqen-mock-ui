/** Pure queries shared by the Reviews list, the sidebar badge and the tab counts (F29 RULE-11, RULE-16, RULE-21). */
export const TEAM_MAX = 10;
export const isDone = (p) => p.state === 'merged' || p.state === 'closed';

/** Team request that reaches `me`: team of at most 10 people, I am a member, I did not author the PR. */
export const teamRequestOf = (pr, me) => (pr.teamRequest && pr.teamRequest.members <= TEAM_MAX && pr.teamRequest.memberIds.includes(me) && pr.authorId !== me ? pr.teamRequest.team : null);
export const requestedOf = (pr, me) => pr.authorId !== me && pr.reviewers.some((r) => r.id === me && r.state === 'pending');

/** `created`: my PRs. `review`: requested of me directly, or through a small team when `teamList` is on. */
export function inTab(pr, tab, me, { teamList = true } = {}) {
  if (tab === 'created') return pr.authorId === me;
  return requestedOf(pr, me) || (teamList && !!teamRequestOf(pr, me));
}

/** Sidebar badge: open, non-draft, non-snoozed PRs requested of me; team requests only with `teamBadge` (RULE-16). */
export function badgeCount(prs, me, { teamList, teamBadge }, snoozed) {
  return prs.filter((p) => !isDone(p) && p.state !== 'draft' && !snoozed(p) && (requestedOf(p, me) || (teamList && teamBadge && !!teamRequestOf(p, me)))).length;
}
