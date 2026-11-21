import { useMemo } from 'react';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useReviews, isSnoozed } from './useReviews.js';
import { useReviewModeConfig, resolveMode } from './useReviewMode.js';
import { useIssueMap } from './useIssueInfo.js';
import { usePrefs } from './usePrefs.js';
import { badgeCount } from './reviewQueries.js';

/** PRs whose effective reviews.mode is not off (the same rule the Reviews list uses). */
export function useVisiblePrs() {
  const rv = useReviews();
  const { entitled } = useCapabilities();
  const issues = useIssueMap();
  const { cfg } = useReviewModeConfig();
  return useMemo(() => rv.prs.filter((p) => resolveMode(cfg, p.teamId, issues.get(p.issueKey)?.projectId, entitled('reviews_full')).mode !== 'off'), [rv.prs, cfg, issues, entitled]);
}

/** `counters.to_review` for the sidebar badge. */
export function useReviewBadge() {
  const { me } = useReviews();
  const [prefs] = usePrefs();
  const prs = useVisiblePrs();
  return useMemo(() => (prefs.reviewsEnabled && me ? badgeCount(prs, me, { teamList: prefs.teamReqInList, teamBadge: prefs.teamReqInBadge }, isSnoozed) : 0), [prs, me, prefs.reviewsEnabled, prefs.teamReqInList, prefs.teamReqInBadge]);
}
