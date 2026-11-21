import { useReviews } from '../../store/useReviews.js';
import { useIssueInfo } from '../../store/useIssueInfo.js';
import { usePrMode } from '../../store/useReviewMode.js';
import { useReviewDiff } from '../../store/useReviewDiff.js';
import { useRepos } from '../../store/useReviewMode.js';
import { useReviewGate } from './useReviewGate.js';

/** Everything the review page needs for one PR: store, linked issue, effective reviews.mode, diff, repo settings, provider-account gate and the stack. */
export function useReviewPage(id) {
  const rv = useReviews();
  const pr = rv.byId[id] || null;
  const issue = useIssueInfo(pr?.issueKey);
  const mode = usePrMode(pr);
  const diff = useReviewDiff(pr ? id : null);
  const repo = useRepos().repos.find((r) => r.id === pr?.repoId);
  const terms = pr ? rv.terms(pr.provider) : null;
  const gate = useReviewGate(pr || { provider: 'github' }, repo, terms || rv.terms('github'));
  const stack = pr?.stack ? rv.prs.filter((p) => p.stack?.id === pr.stack.id).sort((a, b) => a.stack.index - b.stack.index).map((p) => ({ id: p.id, label: p.title, state: p.state, href: `#/review/${p.id}` })) : null;
  return { rv, pr, issue, mode, diff, repo, stack, terms, gate };
}
