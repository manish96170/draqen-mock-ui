/** Group total (F08b section 6): issue count or estimate sum. Pure helpers shared by the query engine and the headers. */
export const round1 = (n) => Math.round(n * 10) / 10;

/** Sum of the estimates of a group; issues without an estimate add 0 and are counted in `unest`. Rounded to one decimal. */
export function sumEstimate(issues) {
  let est = 0, unest = 0;
  for (const i of issues) { if (typeof i.estimate === 'number') est += i.estimate; else unest += 1; }
  return { est: round1(est), unest };
}

/**
 * Whether the toggle is offered for the estimate scales of the teams in scope: 'hidden' when every team has the scale none,
 * 'disabled' when the scope mixes scales (sums would mix units), else 'on'.
 */
export function totalState(scales) {
  const used = [...new Set(scales.filter((s) => s && s !== 'none'))];
  if (!used.length) return { state: 'hidden' };
  if (used.length > 1) return { state: 'disabled', reason: 'These teams use different estimate scales, so their estimates cannot be added up' };
  return { state: 'on', scale: used[0] };
}

/** The mode a header actually shows: the user's choice, forced to count when the toggle is hidden or disabled. */
export const effectiveMode = (pref, state) => (state === 'on' && pref === 'estimate' ? 'estimate' : 'count');
