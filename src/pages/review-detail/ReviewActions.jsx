import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { ReviewSubmitBar } from '../../ui-kit/ReviewSubmitBar/index.jsx';
import { MergeControl } from '../../ui-kit/MergeControl/index.jsx';
import { mergeMessage } from '../../ui-kit/StackBar/index.jsx';
import { usePrefs } from '../../store/usePrefs.js';
import { useToast } from '../../ui-kit/Toast/index.jsx';

const KIND = { approved: 'Approved', changes: 'Changes requested', commented: 'Commented' };

/** Submit bar + merge control. Merge needs review.merge, a linked provider account with write rights, a repo that allows merging from Draqen, no failing checks and no requested changes. */
export function ReviewActions({ pr, rv, terms, repo, gate }) {
  const [prefs, setPrefs] = usePrefs();
  const toast = useToast();
  const closed = pr.state === 'merged' || pr.state === 'closed';
  const blockers = [pr.state === 'draft' && 'Draft: mark as ready first', ...gate.mergeReasons, pr.checks.some((c) => c.state === 'failed') && 'Checks are failing', pr.review === 'changes' && 'Changes were requested'].filter(Boolean);
  const mine = pr.reviewers.find((r) => r.id === rv.me)?.state;
  const native = pr.stack?.kind === 'native' && pr.stack.index > 1;
  return (
    <Stack dir="col" gap="5" align="stretch">
      {!closed && !gate.linked && <Banner tone="info">Reviews are written with your own {terms.name} account. Connect it to approve, request changes or comment.</Banner>}
      {!closed && <ReviewSubmitBar mine={mine} readOnly={!rv.can.write || !gate.linked} isAuthor={pr.authorId === rv.me} approveLabel={terms.approve}
        onSubmit={(kind, body) => { rv.submitReview(pr.id, kind, body); toast.push({ title: `${KIND[kind]} (${terms.short} ${terms.prefix}${pr.number})`, kind: 'success' }); }} />}
      {pr.state !== 'closed' && <MergeControl canMerge={rv.can.merge} blockers={closed ? [] : blockers} strategy={prefs.mergeStrategy} onStrategy={(mergeStrategy) => setPrefs({ mergeStrategy })} allowed={repo?.allowedMethods}
        label={terms.merge} merged={pr.state === 'merged' ? pr.mergedWith || 'squash' : undefined} commitTitle={pr.title} queueOnly={repo?.queueOnly} queue={pr.queue} onQueue={(on) => rv.setQueue(pr.id, on)}
        stackMessage={native ? mergeMessage({ kind: 'native', index: pr.stack.index, total: pr.stack.total }) : undefined}
        onMerge={(s) => { rv.merge(pr.id, s); toast.push({ title: `Merged with ${s}`, kind: 'success' }); }} />}
    </Stack>
  );
}
