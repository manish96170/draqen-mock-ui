const DAYS = { 'Mon-Fri': [1, 2, 3, 4, 5], 'Mon-Sun': [0, 1, 2, 3, 4, 5, 6] };
const mins = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

const pad = (n) => String(n).padStart(2, '0');
/** Business-time due date: skips closed days and holidays (time zone shown, not converted: mock). */
export function nextBreach(cal, startIso, target) {
  const [from, to] = cal.hours.split('-').map(mins);
  const open = DAYS[cal.days] || DAYS['Mon-Fri'];
  const skip = new Set(cal.holidays.map((h) => h[0]));
  const day = new Date(`${startIso.slice(0, 10)}T00:00:00Z`);
  let cur = mins(startIso.slice(11, 16));
  let left = target;
  for (let guard = 0; guard < 800; guard++) {
    const iso = day.toISOString().slice(0, 10);
    if (open.includes(day.getUTCDay()) && !skip.has(iso) && cur < to) {
      const begin = Math.max(cur, from);
      const take = Math.min(left, to - begin);
      left -= take;
      if (left <= 0) return `${iso} ${pad(Math.floor((begin + take) / 60))}:${pad((begin + take) % 60)}`;
    }
    day.setUTCDate(day.getUTCDate() + 1); cur = 0;
  }
  return 'n/a';
}
export const fmtMin = (m) => (m >= 1440 ? `${Math.round(m / 144) / 10} d` : m >= 60 ? `${Math.round(m / 6) / 10} h` : `${m} min`);
