import { weekOf } from './insights.js';

/**
 * Insights click-to-filter (F08c section 7): maps a clicked bar, segment, table row, column or cell to transient "See issues" chips
 * (one per facet, ANDed). `Other` buckets have no single predicate and are not clickable; `No value` becomes the facet key `none`.
 */
export const SLICE_FACET = { status: 'status', statusType: 'statusType', assignee: 'assignee', creator: 'creator', priority: 'priority', label: 'label', project: 'project', cycle: 'cycle', type: 'type', created: 'created_date', completed: 'completed_date', due: 'due_date' };
export const DATE_FACETS = ['created_date', 'completed_date', 'due_date'];
export const OTHER = '_other';
export const NONE = '_none';

const parts = (ms, tz) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms)).map((p) => [p.type, Number(p.value)]));
const offset = (ms, tz) => { const p = parts(ms, tz); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000; };
/** Instant (ms) of local midnight of a calendar date (`YYYY-MM-DD`) in an IANA time zone. */
export function zonedMidnight(date, tz = 'UTC') {
  const guess = Date.parse(`${date}T00:00:00Z`);
  if (tz === 'UTC') return guess;
  return guess - offset(guess - offset(guess, tz), tz);
}
const addDays = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/**
 * Half-open range [from, to) of a week bucket key (Monday date). `created` and `completed` are instants, expanded in the workspace time zone
 * (a week may be 167 or 169 hours across a DST change); `due` is a calendar date, so the range is two date strings.
 */
export function weekRange(key, facet, tz = 'UTC') {
  if (facet === 'due_date') return { from: key, to: addDays(key, 7) };
  return { from: zonedMidnight(key, tz), to: zonedMidnight(addDays(key, 7), tz) };
}
export { weekOf };

/**
 * Chips for a click. `target` = {sliceKey, segKey?}; `spec` = {slice, segment}; `labels` = {slice, segment}; returns null when the target is not clickable.
 * Slice and segment on the same facet produce one chip (the segment value wins only when both agree, otherwise nothing matches and the target is not clickable).
 */
export function chipsFor(spec, target, labels = {}, tz = 'UTC') {
  const { sliceKey, segKey } = target;
  if (sliceKey === OTHER || segKey === OTHER) return null;
  const mk = (axis, key, label) => {
    const facet = SLICE_FACET[axis];
    if (!facet) return null;
    const chip = { facet, key: key === NONE ? 'none' : key, label: label || key };
    if (DATE_FACETS.includes(facet) && key !== NONE) chip.range = weekRange(key, facet, tz);
    return chip;
  };
  const slice = sliceKey == null ? null : mk(spec.slice, sliceKey, labels.slice);
  const seg = segKey == null || spec.segment === 'none' ? null : mk(spec.segment, segKey, labels.segment);
  if (sliceKey != null && !slice) return null;
  if (slice && seg && slice.facet === seg.facet) return slice.key === seg.key ? [slice] : null;
  return [slice, seg].filter(Boolean);
}
