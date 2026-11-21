import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import REVIEWS_SEED from '../data/seeds/reviews.js';
import { providerTerms } from '../data/review/providers.js';
import { usePersistentState } from './usePersistentState.js';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { personaById } from '../personas/index.js';
import { sel } from './selectors.js';

const reviewOf = (rv) => (rv.some((v) => v.state === 'changes') ? 'changes' : rv.length && rv.every((v) => v.state === 'approved') ? 'approved' : 'pending');

/** Apply the persisted overlay (my review, merge, snooze, state) to a seed PR. */
function merged(pr, o, me) {
  if (!o) return pr;
  let reviewers = pr.reviewers;
  if (o.myReview && me) reviewers = [...reviewers.filter((r) => r.id !== me), { id: me, state: o.myReview }];
  return { ...pr, ...(o.state ? { state: o.state } : {}), reviewers, review: reviewOf(reviewers), snooze: o.snooze === undefined ? pr.snooze : o.snooze, mergedWith: o.mergedWith || null, mergedAt: o.mergedAt || pr.mergedAt,
    labels: o.labels || pr.labels, queue: o.queue === undefined ? pr.queue : o.queue, guide: o.guide ? { ...pr.guide, ...o.guide } : pr.guide };
}

/**
 * Reviews store (mock): seed PRs + a persisted overlay. Returns { prs, byId, me, people, can, setState(id, patch) , submitReview, merge, snooze, terms }.
 * `can.merge` / `can.write` come from the persona permissions review.merge / review.write.
 */
export function useReviews() {
  const [over, setOver] = usePersistentState('reviews.state', {});
  const { can } = useCapabilities();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const members = useSelector(sel.members.selectAll);
  const me = persona.memberId;
  const prs = useMemo(() => REVIEWS_SEED.prs.map((p) => merged(p, over[p.id], me)), [over, me]);
  const people = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m.name])), [members]);
  const patch = useCallback((id, p) => setOver((o) => ({ ...o, [id]: { ...o[id], ...p } })), [setOver]);
  const perms = { write: can('review.write'), merge: can('review.merge') };
  return {
    prs, people, me, can: perms, byId: useMemo(() => Object.fromEntries(prs.map((p) => [p.id, p])), [prs]), terms: providerTerms,
    submitReview: (id, kind) => perms.write && patch(id, { myReview: kind }),
    merge: (id, strategy) => perms.merge && patch(id, { state: 'merged', mergedWith: strategy, mergedAt: new Date().toISOString() }),
    setDraft: (id, draft) => perms.write && patch(id, { state: draft ? 'draft' : 'open' }),
    snooze: (id, until) => patch(id, { snooze: until }),
    setLabels: (id, labels) => perms.write && patch(id, { labels }),
    setQueue: (id, on) => perms.merge && patch(id, { queue: on ? { state: 'queued', position: 1, since: new Date().toISOString() } : null }),
    setGuide: (id, guide) => patch(id, { guide }),
  };
}

/** PRs linked to an issue key (issue detail panel). */
export const usePrsForIssue = (key) => { const { prs } = useReviews(); return useMemo(() => prs.filter((p) => p.issueKey === key), [prs, key]); };

/** Snooze state is active until its time passes; "comment" / "rereview" stay until the PR changes. */
export const isSnoozed = (pr, now = Date.now()) => !!pr.snooze && (pr.snooze.kind !== 'time' || Date.parse(pr.snooze.until) > now);

export const providerUrl = (pr) => `https://${pr.provider}.test/${pr.repo}/${pr.provider === 'gitlab' ? '-/merge_requests' : 'pull'}/${pr.number}`;
/** Link target for a PR: Draqen review page, or the provider when the user prefers it ("open in provider"). */
export const prHref = (pr, openIn) => (openIn === 'provider' ? providerUrl(pr) : `#/review/${pr.id}`);
