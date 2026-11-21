import { sizeClass } from '../../ui-kit/SizeChip/index.jsx';

const STATE_LABEL = { open: 'Open', draft: 'Draft', merged: 'Merged', closed: 'Closed' };
const REVIEW_LABEL = { changes: 'Changes requested', requested: 'Review requested', none: 'No reviewers', approved: 'Approved' };
const CHECKS_LABEL = { failed: 'Checks failing', running: 'Checks running', passed: 'Checks passing', none: 'No checks' };
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const ORDER = { size: SIZES, status: ['open', 'draft', 'merged', 'closed'], review_state: Object.keys(REVIEW_LABEL), checks: Object.keys(CHECKS_LABEL), priority: ['1', '2', '3', '4', '0'] };
export const prSize = (pr) => sizeClass(pr.size.implAdd + pr.size.implDel);
export const reviewState = (pr) => (!pr.reviewers.length ? 'none' : pr.review === 'changes' ? 'changes' : pr.review === 'approved' ? 'approved' : 'requested');
export const checksState = (pr) => (!pr.checks.length ? 'none' : pr.checks.some((c) => c.state === 'failed') ? 'failed' : pr.checks.some((c) => c.state === 'running') ? 'running' : 'passed');

/** Attribute getters shared by filter, group and sort. `ctx = { issueOf(key), people, teams, repos, projects }`. */
export const ATTR = {
  status: (pr) => pr.state, author: (pr) => pr.authorId, repo: (pr) => pr.repoId, team: (pr) => pr.teamId, size: prSize, review_state: reviewState, checks: checksState,
  priority: (pr, ctx) => String(ctx.issueOf(pr.issueKey)?.priority ?? 0), label: (pr) => pr.labels, project: (pr, ctx) => ctx.issueOf(pr.issueKey)?.projectId || 'none',
};
const LABEL = {
  status: (v) => STATE_LABEL[v], size: (v) => v, priority: (v) => ['No priority', 'Urgent', 'High', 'Medium', 'Low'][Number(v)] || v, review_state: (v) => REVIEW_LABEL[v], checks: (v) => CHECKS_LABEL[v],
  author: (v, c) => c.people[v] || v, repo: (v, c) => c.repos.find((r) => r.id === v)?.name || v, team: (v, c) => c.teams.find((t) => t.id === v)?.name || v, label: (v) => v,
  project: (v, c) => c.projects?.find((p) => p.id === v)?.name || 'No project',
};
export const groupLabel = (by, v, ctx) => (LABEL[by] ? LABEL[by](v, ctx) : v);
const FILTERS = [['review_state', 'Review state'], ['status', 'Status'], ['author', 'Author'], ['repo', 'Repository'], ['team', 'Team'], ['project', 'Project'], ['size', 'Size'], ['priority', 'Priority'], ['checks', 'Checks'], ['label', 'Provider label']];

export function filterOptions(prs, ctx) {
  const uniq = (f) => [...new Set(prs.flatMap((p) => [].concat(ATTR[f](p, ctx))))].sort();
  return FILTERS.map(([f, label]) => ({ id: f, label, options: (ORDER[f] || uniq(f)).map((id) => ({ id, label: groupLabel(f, id, ctx) })) }));
}

export function applyFilter(prs, filter, ctx) {
  return prs.filter((pr) => filter.every((l) => {
    const has = [].concat(ATTR[l.field](pr, ctx)).some((v) => l.value.includes(v));
    return l.op === 'nin' ? !has : has;
  }));
}

const rank = (pr) => pr.size.implAdd + pr.size.implDel;
const SORT = {
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt), created: (a, b) => b.createdAt.localeCompare(a.createdAt), size: (a, b) => rank(b) - rank(a), risk: (a, b) => b.risk.score - a.risk.score,
  title: (a, b) => a.title.localeCompare(b.title), priority: (a, b, ctx) => (Number(ATTR.priority(a, ctx)) || 9) - (Number(ATTR.priority(b, ctx)) || 9),
};
export const sortPrs = (prs, by, ctx) => prs.toSorted((a, b) => (SORT[by] || SORT.updated)(a, b, ctx));

function bucket(prs, by, ctx) {
  const map = new Map();
  for (const pr of prs) for (const v of [].concat(ATTR[by](pr, ctx))) (map.get(v) || map.set(v, []).get(v)).push(pr);
  const order = ORDER[by] || [...map.keys()].sort();
  return order.filter((k) => map.has(k)).map((k) => ({ key: `${by}:${k}`, label: groupLabel(by, k, ctx), prs: map.get(k) }));
}

/** Groups (and one sub-group level). Groups listed in `pinned` move to the bottom, keeping their order. */
export function groupPrs(prs, by, ctx, sub = 'none', pinned = []) {
  if (by === 'none') return [{ key: 'all', label: '', prs }];
  const groups = bucket(prs, by, ctx).map((g) => ({ ...g, children: sub !== 'none' && sub !== by ? bucket(g.prs, sub, ctx).map((c) => ({ ...c, key: `${g.key}/${c.key}` })) : null }));
  return [...groups.filter((g) => !pinned.includes(g.key)), ...groups.filter((g) => pinned.includes(g.key))];
}
