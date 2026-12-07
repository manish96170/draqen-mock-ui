/** "Planned" for a cycle (F07c section 4.2, B50-15 H8): an issue counted as planned when it was added before the cycle starts or within 24 hours after it starts. Shared by the filter and the insights. */
export const GRACE_MS = 24 * 60 * 60 * 1000;

export const planned = (addedAt, startsAt) => addedAt <= startsAt + GRACE_MS;

/**
 * Value of the added_to_cycle key for an issue: '' (null) without a cycle, else 'planned' or 'added_later'.
 * `starts` maps cycle ids to start times (ms); a cycle without a known start gives ''. `cycleAddedAt` falls back to the creation time (import rule).
 */
export function addedToCycle(issue, starts) {
  if (!issue.cycleId) return '';
  const s = starts?.[issue.cycleId];
  if (s == null) return '';
  const at = Date.parse(issue.cycleAddedAt || issue.createdAt);
  return planned(at, s) ? 'planned' : 'added_later';
}
