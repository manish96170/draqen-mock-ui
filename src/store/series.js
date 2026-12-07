/**
 * Burn-up and cumulative flow series (F08c 4.2, 10), the mock stand-in for the daily rollups: one snapshot per day computed deterministically from the issues.
 * The mock has no status history, so an issue's journey is derived: it is created at `createdAt`; a started or completed issue starts 40% of the way to its last update;
 * a completed or canceled issue ends at `updatedAt`. Days are UTC calendar days (the real rollups use the workspace time zone).
 */
export const CATEGORIES = [['completed', 'Done'], ['canceled', 'Canceled'], ['started', 'In progress'], ['unstarted', 'Todo'], ['backlog', 'Backlog'], ['triage', 'Triage']];
export const MAX_STEPS = 104;
export const LAG_SECONDS = 180;
const DAY = 86400000;

export function journey(i) {
  const created = Date.parse(i.createdAt);
  const last = Math.max(created, Date.parse(i.updatedAt));
  const cat = i.statusCategory;
  const ended = cat === 'completed' || cat === 'canceled' ? last : null;
  const started = cat === 'started' || cat === 'completed' ? created + Math.round((last - created) * 0.4) : null;
  return { created, started, ended, cat };
}
export const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);

/** One snapshot per UTC day from the first creation to `now` (the last one is "today", read live). */
export function dailySnapshots(issues, now) {
  const js = issues.filter((i) => !i.archivedAt).map(journey);
  if (!js.length) return [];
  const first = Math.min(...js.map((j) => j.created));
  const out = [];
  for (let d = Date.parse(`${dayOf(first)}T00:00:00Z`); d <= now; d += DAY) {
    const end = d + DAY;
    const snap = { date: dayOf(d), scope: 0, started: 0, completed: 0, canceled: 0, stock: Object.fromEntries(CATEGORIES.map(([k]) => [k, 0])) };
    for (const j of js) {
      if (j.created >= end) continue;
      snap.scope += 1;
      if (j.started != null && j.started < end) snap.started += 1;
      const done = j.ended != null && j.ended < end;
      if (done && j.cat === 'completed') snap.completed += 1;
      if (done && j.cat === 'canceled') snap.canceled += 1;
      const at = done ? j.cat : j.started != null && j.started < end ? 'started' : j.cat === 'started' || j.cat === 'completed' || j.cat === 'canceled' ? 'unstarted' : j.cat;
      snap.stock[at] += 1;
    }
    out.push(snap);
  }
  return out;
}
const weekStart = (day) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return dayOf(d.getTime()); };
const monthStart = (day) => `${day.slice(0, 7)}-01`;

/** Series per week or month: the value of the last snapshot of each period (the current period ends today), labelled by the period start; at most 104 steps (the newest). */
export function seriesOf(issues, { step = 'week', now }) {
  const daily = dailySnapshots(issues, now);
  const key = step === 'month' ? monthStart : weekStart;
  const last = new Map();
  for (const s of daily) last.set(key(s.date), s);
  const steps = [...last].map(([start, s]) => ({ ...s, start, label: step === 'month' ? start.slice(0, 7) : `Week of ${start}` }));
  return { steps: steps.slice(-MAX_STEPS), step, cut: Math.max(0, steps.length - MAX_STEPS), lagSeconds: LAG_SECONDS };
}
/** A burn-up needs the whole team, project or cycle: any other filter disables it (D-F08c-1). */
export const SERIES_REASON = 'Burn-up uses all issues of this team, project or cycle';
export const seriesAllowed = (scope) => !!scope && !scope.extraFilter;
