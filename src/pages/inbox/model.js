export const TYPES = [
  { id: 'mention', label: 'Mentions', verb: 'mentioned you in', icon: 'user' },
  { id: 'assignment', label: 'Assignments', verb: 'assigned you', icon: 'users' },
  { id: 'status_change', label: 'Status changes', verb: 'changed the status of', icon: 'cycle' },
  { id: 'reply', label: 'Replies', verb: 'replied on', icon: 'send' },
  { id: 'sla_warning', label: 'SLA warnings', verb: 'SLA at risk on', icon: 'clock', locked: true },
  { id: 'review_request', label: 'Review requests', verb: 'requested your review on', icon: 'code', review: true },
  { id: 'review_activity', label: 'Review activity', verb: 'commented on', icon: 'send', review: true },
  { id: 'review_checks', label: 'Review checks', verb: 'checks changed on', icon: 'check', review: true },
];

/** Review notification pre-filter from the personal review settings (F29 RULE-45). `n.bot` = actor is a bot, `n.team` = request came through a team. */
export function reviewHidden(n, prefs) {
  if (n.type === 'review_activity') return prefs.notifComments === 'none' || (prefs.notifComments === 'exclude_bots' && !!n.bot);
  if (n.type === 'review_request') return !prefs.notifReviewRequests || (!!n.team && !prefs.notifTeamRequests);
  if (n.type === 'review_checks') return !prefs.notifChecks;
  return false;
}
export const typeOf = (id) => TYPES.find((x) => x.id === id) || TYPES[0];

export const SNOOZES = [
  { id: 'h1', label: '1 hour', ms: 3600000 }, { id: 'tom', label: 'Tomorrow 9:00', ms: 86400000 }, { id: 'wk', label: 'Next week', ms: 7 * 86400000 },
];

/** Flatten notifications into display rows: group rows (one per issue, with count) and child rows when expanded. */
export function buildRows(list, { group, expanded }) {
  if (!group) return list.map((n) => ({ k: 'n', n }));
  const by = new Map();
  for (const n of list) { if (!by.has(n.issueId)) by.set(n.issueId, []); by.get(n.issueId).push(n); }
  const rows = [];
  for (const [issueId, items] of by) {
    const open = expanded.has(issueId) && items.length > 1;
    rows.push({ k: 'n', n: items[0], count: items.length, issueId, open, unread: items.some((x) => !x.read) });
    if (open) items.slice(1).forEach((n) => rows.push({ k: 'c', n }));
  }
  return rows;
}
