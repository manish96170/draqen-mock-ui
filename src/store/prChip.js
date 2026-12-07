/** Pull request chip (F08b section 8): open plus merged pull requests of an issue, hidden when the viewer lacks access to a linked repository. */
export const COUNTED_STATES = ['open', 'merged'];

/** A repository without an `access` list is open to every internal member; a private one only to the members listed. */
export const canSeeRepo = (repo, memberId) => !repo?.access || (!!memberId && repo.access.includes(memberId));

/** Linked pull requests the viewer may see (those of a repository they cannot open are left out of every list). */
export const visibleLinks = (linked, repos, memberId) => linked.filter((p) => canSeeRepo(repos.find((r) => r.id === p.repoId), memberId));

/** `{ count, hidden }` for one issue. `hidden` = the viewer lacks access to some linked repository (any state, so a plain count never leaks a private link). */
export function prChipOf(linked, repos, memberId) {
  if (linked.some((p) => !canSeeRepo(repos.find((r) => r.id === p.repoId), memberId))) return { count: 0, hidden: true };
  return { count: linked.filter((p) => COUNTED_STATES.includes(p.state)).length, hidden: false };
}

/** Chip data for every issue key that has a link: Map<issueKey, {count, hidden}>. */
export function prChipMap(prs, repos, memberId) {
  const by = new Map();
  for (const p of prs) (by.get(p.issueKey) || by.set(p.issueKey, []).get(p.issueKey)).push(p);
  return new Map([...by].map(([k, linked]) => [k, prChipOf(linked, repos, memberId)]));
}

/** The chip is drawn only for a positive count that the viewer may see. */
export const showPrChip = (info) => !!info && !info.hidden && info.count > 0;
export const prChipLabel = (n) => `${n} linked pull requests`;
