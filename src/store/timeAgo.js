import { NOW } from '../data/prng.js';

/** Short relative time against the mock clock ("5m", "3h", "2d", "4mo"). */
export function ago(iso) {
  const m = Math.max(0, Math.round((NOW - Date.parse(iso)) / 60000));
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  if (m < 1440) return `${Math.round(m / 60)}h`;
  const d = Math.round(m / 1440);
  return d < 30 ? `${d}d` : `${Math.round(d / 30)}mo`;
}
