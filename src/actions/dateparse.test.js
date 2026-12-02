import { describe, it, expect } from 'vitest';
import { parseDue, parseRemind, duePresets, remindPresets, endOfWeek, fmtDate } from './dateparse.js';

const now = new Date(2026, 11, 2, 10, 0); // Wed Dec 2 2026, local
const o = { now };
const d = (s) => parseDue(s, o)?.date;

describe('dateparse: due dates', () => {
  it.each([
    ['24h', '2026-12-03'], ['7 days', '2026-12-09'], ['3d', '2026-12-05'], ['2 weeks', '2026-12-16'], ['1 month', '2027-01-02'], ['in 5 weeks', '2027-01-06'],
    ['today', '2026-12-02'], ['tomorrow', '2026-12-03'], ['yesterday', '2026-12-01'], ['next week', '2026-12-09'], ['eow', '2026-12-06'], ['eom', '2026-12-31'],
    ['fri', '2026-12-04'], ['wed', '2026-12-09'], ['next monday', '2026-12-07'], ['Feb 9', '2027-02-09'], ['9 Feb', '2027-02-09'], ['Dec 25', '2026-12-25'],
    ['Feb 9 2028', '2028-02-09'], ['2027-02-09', '2027-02-09'], ['2/9', '2027-02-09'],
  ])('%s -> %s', (i, out) => expect(d(i)).toBe(out));
  it('is case-insensitive and trims', () => expect(d('  TOMORROW ')).toBe('2026-12-03'));
  it('day-first locales read 2/9 as 2 September', () => expect(parseDue('2/9', { now, locale: 'en-GB' }).date).toBe('2027-09-02'));
  it('rolls a year-less date in the past to next year', () => expect(d('Dec 1')).toBe('2027-12-01'));
  it('rejects invalid and unsupported text without throwing', () => {
    for (const bad of ['', 'banana', 'Feb 30', '0 days', '1000 days', '53 weeks', '25 months', '13/45', 'soonish']) expect(parseDue(bad, o), bad).toBeNull();
    expect(parseDue(null, o)).toBeNull();
  });
  it('week start moves end of week', () => { expect(fmtDate(endOfWeek(now, 1))).toBe('2026-12-06'); expect(fmtDate(endOfWeek(now, 0))).toBe('2026-12-05'); });
  it('presets resolve and omit end of next cycle without a cycle', () => {
    const p = duePresets(now);
    expect(p.map((x) => x.id)).toEqual(['tomorrow', 'eow', 'week']);
    expect(p[0].date).toBe('2026-12-03');
    expect(duePresets(now, { nextCycleEnd: new Date(2026, 11, 20) }).at(-1)).toMatchObject({ id: 'cycle', date: '2026-12-20' });
  });
});

describe('dateparse: reminders', () => {
  const at = (s) => { const r = parseRemind(s, o); return r && new Date(r.at); };
  it('parses a clock time as the next occurrence', () => {
    expect(at('4 pm').getHours()).toBe(16); expect(at('4 pm').getDate()).toBe(2);
    expect(at('9am').getDate()).toBe(3);
    expect(at('16:30').getMinutes()).toBe(30);
  });
  it('parses relative hours exactly and days at the morning hour', () => {
    expect(at('in 3 hours').getTime()).toBe(+now + 3 * 3600e3);
    expect(at('2 days').getHours()).toBe(9);
  });
  it('combines a date and a time', () => { const r = at('tomorrow at 4pm'); expect([r.getDate(), r.getHours()]).toEqual([3, 16]); });
  it('enforces the 1 minute and 1 year bounds', () => {
    expect(parseRemind('yesterday 4pm', o)).toBeNull();
    expect(parseRemind('2 years', o)).toBeNull();
    expect(parseRemind('0.5 min', o)).toBeNull();
    expect(parseRemind('25:00', o)).toBeNull();
  });
  it('presets drop the evening row after 17:00 and Next cycle without a cycle', () => {
    expect(remindPresets(now).map((x) => x.id)).toEqual(['hour', '3h', 'evening', 'tomorrow', 'week', 'month']);
    expect(remindPresets(new Date(2026, 11, 2, 18, 0)).map((x) => x.id)).not.toContain('evening');
    expect(remindPresets(now, { nextCycleStart: new Date(2026, 11, 14) }).at(-1).id).toBe('cycle');
  });
});
