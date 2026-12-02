/** Client-only natural-language date and time parser (docs/ui/issue-context-menu.md 4.2 and 4.11). Never throws; unsupported text returns null. Local time zone. */
const DAYMS = 86400000;
const EN_MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const EN_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const DAY_FIRST = /^(en-gb|en-au|en-nz|en-ie|es|fr|de|it|pt)/i;
const UNIT = { h: 'h', hr: 'h', hrs: 'h', hour: 'h', hours: 'h', min: 'min', mins: 'min', minute: 'min', minutes: 'min', d: 'd', day: 'd', days: 'd', w: 'w', wk: 'w', week: 'w', weeks: 'w', mo: 'mo', month: 'mo', months: 'mo', y: 'y', yr: 'y', year: 'y', years: 'y' };
const LIMIT = { h: 999, min: 999, d: 999, w: 52, mo: 24, y: 2 };

export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
export const fmtDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fmtShort = (d, locale = 'en') => d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
export const parseIsoDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };

/** Last day of the week that starts on `weekStart` (0 Sunday .. 6 Saturday). */
export const endOfWeek = (d, weekStart = 1) => addDays(startOfDay(d), (weekStart + 6 - d.getDay() + 7) % 7);

const names = (locale, kind) => {
  const out = new Map();
  const add = (n, i) => { const k = n.toLowerCase().replace(/\./g, ''); out.set(k, i); if (k.length > 3) out.set(k.slice(0, 3), i); };
  (kind === 'month' ? EN_MONTHS : EN_DAYS).forEach(add);
  try {
    for (let i = 0; i < (kind === 'month' ? 12 : 7); i++) {
      const d = kind === 'month' ? new Date(2024, i, 1) : new Date(2024, 0, 7 + i);
      for (const w of ['long', 'short']) add(new Intl.DateTimeFormat(locale, kind === 'month' ? { month: w } : { weekday: w }).format(d), i);
    }
  } catch { /* unknown locale: English only */ }
  return out;
};
const mk = (y, m, d) => { const x = new Date(y, m, d); return x.getMonth() === m && x.getDate() === d ? x : null; };
const nextOccurrence = (m, d, today) => { let x = mk(today.getFullYear(), m, d); if (x && x < today) x = mk(today.getFullYear() + 1, m, d); return x; };

function relative(n, unit, now) {
  const k = UNIT[unit];
  if (!k || !(n >= (k === 'h' || k === 'min' ? 0.01 : 1)) || n > LIMIT[k]) return null;
  if (k === 'h') return new Date(now.getTime() + n * 3600e3);
  if (k === 'min') return new Date(now.getTime() + n * 60e3);
  if (k === 'd') return addDays(now, Math.round(n));
  if (k === 'w') return addDays(now, Math.round(n * 7));
  if (k === 'mo') return new Date(now.getFullYear(), now.getMonth() + Math.round(n), now.getDate(), now.getHours(), now.getMinutes());
  return new Date(now.getFullYear() + Math.round(n), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes());
}

/** Date-granularity parse. Returns a Date (hour units keep the clock time) or null. */
export function parseDateText(input, { now = new Date(), locale = 'en', weekStart = 1 } = {}) {
  const s = String(input || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!s) return null;
  const today = startOfDay(now);
  let m = /^(?:in )?(\d+(?:\.\d+)?) ?([a-z]+)$/.exec(s);
  if (m && UNIT[m[2]]) return relative(parseFloat(m[1]), m[2], now);
  if (s === 'today') return today;
  if (s === 'tomorrow') return addDays(today, 1);
  if (s === 'yesterday') return addDays(today, -1);
  if (s === 'next week') return addDays(today, 7);
  if (s === 'next month') return new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
  if (s === 'eow') return endOfWeek(now, weekStart);
  if (s === 'eom') return new Date(today.getFullYear(), today.getMonth() + 1, 0);
  const days = names(locale, 'day');
  m = /^(?:next )?([a-z.]+)$/.exec(s);
  if (m && days.has(m[1].replace('.', ''))) return addDays(today, ((days.get(m[1].replace('.', '')) - today.getDay() + 6) % 7) + 1);
  m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return mk(+m[1], +m[2] - 1, +m[3]);
  const months = names(locale, 'month');
  m = /^([a-z.]+) (\d{1,2})(?:,? (\d{4}))?$/.exec(s);
  if (m && months.has(m[1].replace('.', ''))) return m[3] ? mk(+m[3], months.get(m[1].replace('.', '')), +m[2]) : nextOccurrence(months.get(m[1].replace('.', '')), +m[2], today);
  m = /^(\d{1,2}) ([a-z.]+)(?: (\d{4}))?$/.exec(s);
  if (m && months.has(m[2].replace('.', ''))) return m[3] ? mk(+m[3], months.get(m[2].replace('.', '')), +m[1]) : nextOccurrence(months.get(m[2].replace('.', '')), +m[1], today);
  m = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(s);
  if (m) {
    const [a, b] = DAY_FIRST.test(locale) ? [+m[2], +m[1]] : [+m[1], +m[2]];
    return m[3] ? mk(+m[3], a - 1, b) : nextOccurrence(a - 1, b, today);
  }
  return null;
}

/** Due date: `{date: 'YYYY-MM-DD', label}` or null. */
export function parseDue(input, opts = {}) {
  const d = parseDateText(input, opts);
  return d ? { date: fmtDate(d), label: fmtShort(d, opts.locale) } : null;
}

const TIME = /(?:^| )(?:at )?(noon|eod|\d{1,2}:\d{2} ?(?:am|pm)?|\d{1,2} ?(?:am|pm))$/;
/** Reminder instant: `{at: ISO, label}` or null. Between 1 minute and 1 year ahead (spec 4.11). */
export function parseRemind(input, { now = new Date(), locale = 'en', weekStart = 1, morningHour = 9 } = {}) {
  const s = String(input || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!s) return null;
  let at = null;
  const tm = TIME.exec(s);
  if (tm) {
    const t = tm[1];
    let h = 12, min = 0;
    if (t === 'eod') h = 17; else if (t !== 'noon') {
      const p = /^(\d{1,2})(?::(\d{2}))? ?(am|pm)?$/.exec(t);
      h = +p[1]; min = +(p[2] || 0);
      if (p[3] === 'pm' && h < 12) h += 12; if (p[3] === 'am' && h === 12) h = 0;
      if (h > 23 || min > 59) return null;
    }
    const rest = s.slice(0, tm.index).trim();
    const day = rest ? parseDateText(rest, { now, locale, weekStart }) : startOfDay(now);
    if (!day) return null;
    at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, min);
    if (!rest && at <= now) at = addDays(at, 1);
  } else {
    const d = parseDateText(s, { now, locale, weekStart });
    if (!d) return null;
    at = /^(?:in )?\d+(?:\.\d+)? ?(h|hr|hrs|hour|hours|min|mins|minute|minutes)$/.test(s) ? d : new Date(d.getFullYear(), d.getMonth(), d.getDate(), morningHour);
  }
  const ahead = at - now;
  if (ahead < 60e3 || ahead > 366 * DAYMS) return null;
  return { at: at.toISOString(), label: `${fmtShort(at, locale)} ${at.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}` };
}

/** Due-date presets (spec 4.2); `nextCycleEnd` is a Date or null (row omitted). */
export function duePresets(now = new Date(), { weekStart = 1, nextCycleEnd = null } = {}) {
  const t = startOfDay(now);
  const rows = [['tomorrow', 'Tomorrow', addDays(t, 1)], ['eow', 'End of this week', endOfWeek(t, weekStart)], ['week', 'In one week', addDays(t, 7)]];
  if (nextCycleEnd) rows.push(['cycle', 'End of next cycle', nextCycleEnd]);
  return rows.map(([id, label, d]) => ({ id, label, date: fmtDate(d), hint: fmtShort(d) }));
}

/** Reminder presets (spec 4.11): the evening row disappears after 17:00, Next cycle needs an upcoming cycle. */
export function remindPresets(now = new Date(), { weekStart = 1, morningHour = 9, eveningHour = 18, nextCycleStart = null } = {}) {
  const at = (d, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h);
  const t = startOfDay(now);
  const nextWeek = addDays(t, ((weekStart - t.getDay() + 7) % 7) || 7);
  const rows = [['hour', 'An hour from now', new Date(+now + 3600e3)], ['3h', 'In 3 hours', new Date(+now + 3 * 3600e3)]];
  if (now.getHours() < 17) rows.push(['evening', 'This evening', at(t, eveningHour)]);
  rows.push(['tomorrow', 'Tomorrow', at(addDays(t, 1), morningHour)], ['week', 'Next week', at(nextWeek, morningHour)],
    ['month', 'A month from now', at(new Date(t.getFullYear(), t.getMonth() + 1, t.getDate()), morningHour)]);
  if (nextCycleStart) rows.push(['cycle', 'Next cycle', at(nextCycleStart, morningHour)]);
  return rows.map(([id, label, d]) => ({ id, label, at: d.toISOString(), hint: `${fmtShort(d)} ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}` }));
}
