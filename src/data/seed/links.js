import { makeRng, NOW, DAY } from '../prng.js';

const INVERSE = { blocks: 'blocked_by', relates: 'relates', duplicate: 'duplicated_by' };
const GRACE = DAY;
const iso = (t) => new Date(t).toISOString();

/**
 * Adds the fields behind the filter keys of F07c: `relations` (both sides, one relation per pair, blocking only from an earlier to a later issue so it never loops),
 * `cycleAddedAt` (a mix of added before the start, inside the 24 hour grace, exactly at its end, and added later) and `closedOrigin`.
 * Uses its own PRNG so the base seed sequence, and every id and title in it, stays as it was.
 */
export function addLinks(issues, cycles, seed) {
  const rng = makeRng((seed ^ 0x51ed) >>> 0);
  const start = Object.fromEntries(cycles.map((c) => [c.id, Date.parse(c.startsAt)]));
  const n = issues.length;
  for (let k = 0; k < n; k++) {
    if (!rng.chance(0.22)) continue;
    const j = rng.int(0, n - 1), a = issues[k], b = issues[j];
    if (a === b || (a.relations || []).some((r) => r.id === b.id) || (b.relations || []).some((r) => r.id === a.id)) continue;
    const type = rng.weighted(['blocks', 'relates', 'duplicate'], [45, 40, 15]);
    const [x, y] = type === 'blocks' && j < k ? [b, a] : [a, b];
    (x.relations ||= []).push({ type, id: y.id });
    (y.relations ||= []).push({ type: INVERSE[type], id: x.id });
  }
  for (const i of issues) {
    if (i.cycleId) {
      const s = start[i.cycleId];
      const roll = rng.next();
      const canLater = s + GRACE + 1000 <= NOW - 3600000;
      let at;
      if (roll < 0.3) at = s - rng.int(1, 9 * 24) * 3600000;
      else if (roll < 0.45) at = s + rng.int(0, 24) * 3600000;
      else if (roll < 0.5) at = s + GRACE;
      else at = canLater ? s + GRACE + rng.int(1, 8 * 24) * 3600000 + 1000 : s - rng.int(1, 5) * 3600000;
      i.cycleAddedAt = iso(Math.min(at, NOW));
    }
    if (i.statusCategory === 'completed' || i.statusCategory === 'canceled') i.closedOrigin = rng.weighted(['user', 'rule', 'auto_close', 'system', 'import'], [55, 10, 18, 7, 10]);
  }
  return issues;
}
