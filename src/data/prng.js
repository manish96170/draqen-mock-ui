/** Deterministic PRNG (mulberry32) and helpers. */
export function makeRng(seed = 42) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = (arr) => arr[Math.floor(next() * arr.length)];
  const chance = (p) => next() < p;
  const weighted = (items, weights) => {
    let r = next() * weights.reduce((x, y) => x + y, 0);
    for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  };
  return { next, int, pick, chance, weighted };
}
export const NOW = Date.parse('2026-11-18T09:00:00Z');
export const DAY = 86400000;
export const iso = (t) => new Date(t).toISOString();
