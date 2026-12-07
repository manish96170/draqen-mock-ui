import { useSelector } from 'react-redux';
import { PullRequestCard } from '../ui-kit/PullRequestCard/index.jsx';
import { EmptyState } from '../ui-kit/EmptyState/index.jsx';
import { Stack } from '../ui-kit/Stack/index.jsx';
import { useReviews, prHref } from '../store/useReviews.js';
import { usePrefs } from '../store/usePrefs.js';
import { personaById } from '../personas/index.js';
import { visibleLinks } from '../store/prChip.js';
import REVIEWS from '../data/seeds/reviews.js';

/** Git links panel of an issue: rich cards that open the review page (or the provider, per preference). Links of repositories the viewer cannot access are left out. */
export function PrLinks({ issueKey }) {
  const rv = useReviews();
  const [prefs] = usePrefs();
  const me = personaById(useSelector((s) => s.settings.persona)).memberId;
  const prs = visibleLinks(rv.prs.filter((p) => p.issueKey === issueKey), REVIEWS.repos, me);
  if (!prs.length) return <EmptyState icon="code" title="No linked pull or merge requests" description="Mention the issue key in a branch name, title or commit to link one." />;
  return (
    <Stack dir="col" gap="4" align="stretch">
      {prs.map((pr) => <PullRequestCard key={pr.id} variant="card" pr={pr} people={rv.people} terms={rv.terms(pr.provider)} href={prHref(pr, prefs.openIn)} />)}
    </Stack>
  );
}
