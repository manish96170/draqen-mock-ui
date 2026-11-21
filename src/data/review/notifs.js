import { NOW, iso } from '../prng.js';

/** Review notifications for the Inbox (types review_request, review_activity, review_checks). `bot` = the actor is a bot account (exclude_bots filter). */
const H = 3600e3;
const ROWS = [
  ['review_request', 'pr-2', 'm-3', 'requested your review on', 1], ['review_request', 'pr-7', 'm-6', 'requested a review from platform-reviewers on', 2, { team: true }],
  ['review_request', 'pr-15', 'm-11', 'requested a review from platform-reviewers on', 3, { team: true }], ['review_activity', 'pr-1', 'm-3', 'approved', 4],
  ['review_activity', 'pr-8', 'm-3', 'requested changes on', 5], ['review_activity', 'pr-6', 'm-5', 'commented on', 6], ['review_activity', 'pr-7', 'm-12', 'dependabot commented on', 7, { bot: true }],
  ['review_checks', 'pr-2', 'm-3', 'checks failed on', 2], ['review_checks', 'pr-8', 'm-12', 'was removed from the merge queue:', 3, { queue: true }],
  ['review_checks', 'pr-18', 'm-3', 'was added to the merge queue:', 8, { queue: true }],
];
export const REVIEW_NOTIFS = ROWS.map(([type, prId, actorId, verb, h, x = {}], i) => ({ id: `rn-${i + 1}`, type, prId, issueId: `pr:${prId}`, actorId, verb, read: i > 4, createdAt: iso(NOW - h * H), ...x }));
