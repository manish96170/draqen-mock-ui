/** Per-team menu configuration (spec 3.7, 3.8, 4.3): estimate scale and whether cycles are on. Keyed by team key. */
export const TEAM_CONFIG = {
  ENG: { scale: 'points', cycles: true }, DSN: { scale: 'tshirt', cycles: true }, SUP: { scale: 'none', cycles: false }, OPS: { scale: 'hours', cycles: true },
};
export const configOf = (team) => TEAM_CONFIG[team?.key] || { scale: 'points', cycles: true };

const SCALES = {
  points: [1, 2, 3, 5, 8].map((v) => [v, String(v)]),
  fibonacci: [1, 2, 3, 5, 8, 13, 21].map((v) => [v, String(v)]),
  tshirt: ['XS', 'S', 'M', 'L', 'XL'].map((l, i) => [i + 1, l]),
  hours: [0.25, 0.5, 1, 2, 4, 8].map((v) => [v, `${v} h`]),
};
/** Rows of the Estimate submenu (without "No estimate"); key = number shortcut 1..9 where the row fits. */
export const estimateRows = (scale) => (SCALES[scale] || []).map(([value, label], i) => ({ value, label, key: i < 9 ? String(i + 1) : undefined }));
/** Does the scale accept a typed number (spec 3.8: points and hours)? */
export const typedEstimate = (scale) => scale === 'points' || scale === 'hours';
export const estimateLabel = (scale, value) => (value == null ? '' : (SCALES[scale] || []).find(([v]) => v === value)?.[1] || String(value));
/** Typed text -> number within the scale rules (step 0.5 up to 1000 for points, 0.25 up to 9999 for hours), else null. */
export function parseEstimate(scale, text) {
  const n = Number(String(text).trim());
  if (!typedEstimate(scale) || !Number.isFinite(n) || String(text).trim() === '' || n < 0) return null;
  const [step, max] = scale === 'hours' ? [0.25, 9999] : [0.5, 1000];
  return n <= max && Math.abs(n / step - Math.round(n / step)) < 1e-9 ? n : null;
}
