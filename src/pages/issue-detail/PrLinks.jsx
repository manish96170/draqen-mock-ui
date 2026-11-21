import { PullRequestCard } from '../../ui-kit/PullRequestCard/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useReviews, prHref } from '../../store/useReviews.js';
import { usePrefs } from '../../store/usePrefs.js';

/** PR / MR / Git links panel of an issue: rich cards that open the review page (or the provider, per preference). */
export function PrLinks({ issueKey }) {
  const rv = useReviews();
  const [prefs] = usePrefs();
  const prs = rv.prs.filter((p) => p.issueKey === issueKey);
  if (!prs.length) return <EmptyState icon="code" title="No linked pull or merge requests" description="Mention the issue key in a branch name, title or commit to link one." />;
  return (
    <Stack dir="col" gap="4" align="stretch">
      {prs.map((pr) => <PullRequestCard key={pr.id} variant="card" pr={pr} people={rv.people} terms={rv.terms(pr.provider)} href={prHref(pr, prefs.openIn)} />)}
    </Stack>
  );
}
