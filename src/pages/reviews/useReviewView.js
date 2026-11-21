import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { useReviews, isSnoozed } from '../../store/useReviews.js';
import { useVisiblePrs } from '../../store/useReviewBadge.js';
import { useIssueMap } from '../../store/useIssueInfo.js';
import { usePrefs } from '../../store/usePrefs.js';
import { inTab, isDone, teamRequestOf } from '../../store/reviewQueries.js';
import { SEEDS } from '../../data/seeds/index.js';
import { applyFilter, groupPrs, sortPrs } from './reviewList.js';

/** Everything the Reviews list renders: PRs visible for the persona (mode off hidden), tab counts, filtered / sorted / grouped (and sub-grouped) result. */
export function useReviewView({ tab, display: d, pinned }) {
  const rv = useReviews();
  const issues = useIssueMap();
  const [prefs] = usePrefs();
  const teams = useSelector(sel.teams.selectAll);
  const projects = useSelector(sel.projects.selectAll);
  const visible = useVisiblePrs();
  const ctx = useMemo(() => ({ issueOf: issues.get, people: rv.people, teams, repos: SEEDS.reviews.repos, projects }), [issues, rv.people, teams, projects]);
  const opts = { teamList: prefs.teamReqInList };
  const groups = useMemo(() => {
    const pool = visible.filter((p) => inTab(p, tab, rv.me, opts) && (d.drafts || p.state !== 'draft') && (d.closed || !isDone(p)) && (d.snoozed || !isSnoozed(p)));
    return groupPrs(sortPrs(applyFilter(pool, d.filter, ctx), d.sort, ctx), d.group, ctx, d.sub, pinned);
  }, [visible, tab, d, ctx, rv.me, pinned, prefs.teamReqInList]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = (t) => visible.filter((p) => inTab(p, t, rv.me, opts) && !isDone(p) && p.state !== 'draft' && !isSnoozed(p)).length;
  const flat = useMemo(() => groups.flatMap((g) => (d.collapsed.includes(g.key) ? [] : g.children ? g.children.flatMap((c) => (d.collapsed.includes(c.key) ? [] : c.prs)) : g.prs)), [groups, d.collapsed]);
  return { rv, ctx, visible, groups, flat, counts: { review: open('review'), created: open('created') }, viaTeam: (p) => (tab === 'review' ? teamRequestOf(p, rv.me) : null), filtered: d.filter.length > 0 };
}
