import { keysOf, measureOf, TIME_MEASURES } from './insights.js';

/** Scatterplot data of a time measure (F08c 4.1, 5): points, percentiles over the FULL set (never the sample), deterministic sampling. */
export const POINT_LIMIT = 2000;
export const OUTLIER_EXTRA = 50;
export const MIN_FOR_PERCENTILES = 5;
export const MAX_SCATTER_SLICES = 12;
export const PERCENTILE_KEYS = [['p25', 0.25], ['p50', 0.5], ['p75', 0.75], ['p95', 0.95]];

/** FNV-1a, 32 bit: the mock stand-in for the server's `hashtext(issue_id || spec_hash)`. */
export function hash32(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return h >>> 0; }

/** Continuous percentile (linear interpolation between ranks, like SQL `percentile_cont`) of an ascending array; `p` in 0..1. */
export function percentileOf(sorted, p) {
  if (!sorted.length) return null;
  const at = p * (sorted.length - 1);
  const lo = Math.floor(at);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (at - lo);
}
/** `{n, p25, p50, p75, p95}`, or null when fewer than 5 values ("too few"). */
export function percentiles(values, min = MIN_FOR_PERCENTILES) {
  if (values.length < min) return null;
  const sorted = values.toSorted((a, b) => a - b);
  return { n: values.length, ...Object.fromEntries(PERCENTILE_KEYS.map(([k, p]) => [k, percentileOf(sorted, p)])) };
}

/**
 * At most `limit` points ordered by hash(id + spec hash), plus up to `extra` highest points above the 99th percentile of the whole set that the hash missed.
 * The result does not depend on the input order. `sampled` is false and the list is returned untouched when it fits.
 */
export function samplePoints(points, { limit = POINT_LIMIT, extra = OUTLIER_EXTRA, specHash = '' } = {}) {
  if (points.length <= limit) return { points, sampled: false, extras: 0 };
  const byHash = points.map((p) => ({ p, h: hash32(`${p.id}|${specHash}`) })).sort((a, b) => a.h - b.h || (a.p.id < b.p.id ? -1 : 1));
  const chosen = new Set(byHash.slice(0, limit).map((x) => x.p.id));
  const p99 = percentileOf(points.map((p) => p.value).sort((a, b) => a - b), 0.99);
  const outliers = points.filter((p) => p.value > p99 && !chosen.has(p.id)).sort((a, b) => b.value - a.value || (a.id < b.id ? -1 : 1)).slice(0, extra);
  outliers.forEach((p) => chosen.add(p.id));
  return { points: points.filter((p) => chosen.has(p.id)), sampled: true, extras: outliers.length };
}

/**
 * `spec` = {measure, slice, segment}; `lk` = lookups with the workspace time zone. `canRead(issue)` drops issues the viewer cannot read (the mock has no restricted issues, so it defaults to all).
 * An issue in several slices (labels) is one point per slice; the segment is the issue's first value on that axis.
 */
export function buildScatter(issues, spec, lk, { now = Date.now(), canRead = () => true, limit = POINT_LIMIT, specHash = '' } = {}) {
  if (!TIME_MEASURES.includes(spec.measure)) return null;
  const all = [];
  const labels = new Map();
  for (const i of issues) {
    if (!canRead(i)) continue;
    const value = measureOf(i, spec.measure, now);
    if (value == null) continue;
    const seg = spec.segment === 'none' ? null : keysOf(i, spec.segment, lk)[0];
    for (const s of keysOf(i, spec.slice, lk)) { labels.set(s.key, s.label); all.push({ id: `${i.id}:${s.key}`, issueId: i.id, key: i.key, title: i.title, value, sliceKey: s.key, segKey: seg?.key ?? null, segLabel: seg?.label }); }
  }
  const counts = new Map();
  all.forEach((p) => counts.set(p.sliceKey, (counts.get(p.sliceKey) || 0) + 1));
  const date = ['created', 'completed', 'due'].includes(spec.slice);
  let order = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || String(labels.get(a)).localeCompare(labels.get(b)));
  const merged = order.length > MAX_SCATTER_SLICES ? order.slice(MAX_SCATTER_SLICES - 1) : [];
  if (merged.length) order = [...order.slice(0, MAX_SCATTER_SLICES - 1), '_other'];
  if (date) order = order.filter((k) => k !== '_other').sort().concat(merged.length ? ['_other'] : []);
  const inOther = new Set(merged);
  for (const p of all) if (inOther.has(p.sliceKey)) p.sliceKey = '_other';
  const slices = order.map((key) => {
    const mine = all.filter((p) => p.sliceKey === key);
    return { key, label: key === '_other' ? 'Other' : labels.get(key), n: mine.length, pct: percentiles(mine.map((p) => p.value)), ...(key === '_other' ? { otherN: merged.length } : {}) };
  });
  const rank = new Map(order.map((k, n) => [k, n]));
  const sorted = all.toSorted((a, b) => rank.get(a.sliceKey) - rank.get(b.sliceKey) || a.value - b.value || (a.id < b.id ? -1 : 1));
  const sample = samplePoints(sorted, { limit, specHash });
  const segs = new Map();
  sample.points.forEach((p) => p.segKey != null && segs.set(p.segKey, p.segLabel));
  return { pointCount: all.length, points: sample.points, sampled: sample.sampled, extras: sample.extras, limit, slices, overall: percentiles(all.map((p) => p.value)), overallN: all.length, segments: [...segs].map(([key, label]) => ({ key, label })) };
}
