import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { ChecksList } from '../../ui-kit/ChecksList/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { PreviewLinks } from '../../ui-kit/PreviewLinks/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { usePrefs } from '../../store/usePrefs.js';
import { ReviewActions } from './ReviewActions.jsx';

const BODY = 'Stubs the gateway call so checkout tests can assert the attempt lifecycle without network access. Retries share one back-off policy and amounts are rounded once at the boundary.';

export function OverviewTab({ pr, rv, terms, diff, mode, repo, gate }) {
  const [prefs] = usePrefs();
  const full = mode.raw === 'full' || mode.raw === 'full_ai';
  return (
    <Stack dir="col" gap="5" align="stretch">
      {mode.mode === 'list' && !mode.capped && <Banner tone="info">Reviews are in list mode for this team. The code is read in {terms.name}; use Open in {terms.name} to review it.</Banner>}
      {mode.capped && <EntitlementLock feature="reviews_full" />}
      {full && !repo?.codeAccess && <Banner tone="warning">Code access is off for {pr.repo}. An admin can enable it under Repositories and code access.</Banner>}
      {pr.queue?.state === 'removed' && <Banner tone="danger" title="Removed from the merge queue">{pr.queue.reason}. A notification was sent to you in the inbox.</Banner>}
      {pr.state === 'draft' && <Banner tone="info" action={rv.can.write && pr.authorId === rv.me ? <Button size="sm" onClick={() => rv.setDraft(pr.id, false)}>Ready for review</Button> : undefined}>
        This is a draft. {prefs.autoConvertDraft ? 'Auto-convert is on: it becomes ready for review when a review is requested.' : 'Auto-convert drafts is off in your code review preferences.'}</Banner>}
      <SectionCard title="Description"><p>{BODY}</p></SectionCard>
      <SectionCard title={`Commits (${diff.commits.length})`}>
        {diff.loading ? <p>Loading…</p> : diff.commits.map((c) => <MiniRow key={c.sha} kicker={c.sha} title={c.title} />)}
      </SectionCard>
      <SectionCard title="Checks" description={pr.previews.length ? 'Preview deployed' : undefined}><ChecksList checks={pr.checks} /><PreviewLinks links={pr.previews} /></SectionCard>
      <SectionCard title="Review"><ReviewActions pr={pr} rv={rv} terms={terms} repo={repo} gate={gate} /></SectionCard>
    </Stack>
  );
}
