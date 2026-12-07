import { describe, it, expect } from 'vitest';
import * as E from './engine.js';

const S = Date.UTC(2026, 11, 7, 9, 0, 0);
const issue = { id: 'iss-1', key: 'ENG-1', title: 'T' };
const mk = (o = {}) => ({ ...E.newTimer({ id: 'tm-1', issue, now: S, tz: 'UTC' }), ...o });

describe('elapsed arithmetic', () => {
  it('counts now minus start', () => { expect(E.elapsedSeconds(mk(), S + 90_000)).toBe(90); });
  it('excludes paused time, including the pause in progress', () => {
    let t = E.pauseTimer(mk(), S + 60_000);
    expect(E.elapsedSeconds(t, S + 600_000)).toBe(60);
    t = E.resumeTimer(t, S + 120_000);
    expect(t.pausedTotalMs).toBe(60_000);
    expect(E.elapsedSeconds(t, S + 180_000)).toBe(120);
  });
  it('excludes discarded idle time and never goes negative', () => {
    expect(E.elapsedSeconds(mk({ idleDiscardMs: 30_000 }), S + 90_000)).toBe(60);
    expect(E.elapsedSeconds(mk({ idleDiscardMs: 1e9 }), S + 1000)).toBe(0);
    expect(E.elapsedMs(mk(), S - 5000)).toBe(0);
  });
  it('rounds down to whole seconds', () => { expect(E.elapsedSeconds(mk(), S + 1999)).toBe(1); });
  it('formats clock and human text', () => {
    expect(E.clock(3725)).toBe('1:02:05');
    expect(E.clock(5)).toBe('0:00:05');
    expect(E.human(45)).toBe('45 s');
    expect(E.human(3900)).toBe('1 h 5 min');
  });
});

describe('idle', () => {
  it('detects idle only past the limit, and is off at 0', () => {
    expect(E.idleSince(S, S + 599_000, 600_000)).toBe(null);
    expect(E.idleSince(S, S + 600_000, 600_000)).toBe(S);
    expect(E.idleSince(S, S + 9e9, 0)).toBe(null);
  });
  it('discard and continue removes the idle span, bounded by the elapsed time', () => {
    const t = E.discardIdle(mk(), S + 60_000, S + 180_000);
    expect(t.idleDiscardMs).toBe(120_000);
    expect(E.elapsedSeconds(t, S + 180_000)).toBe(60);
    expect(E.discardIdle(mk(), S - 1e7, S + 1000).idleDiscardMs).toBe(1000);
  });
  it('discard and stop ends the worklog at the idle start', () => {
    expect(E.worklogOf(mk(), S + 60_000).seconds).toBe(60);
  });
});

describe('stale recovery', () => {
  it('is stale only while running and past the limit', () => {
    expect(E.isStale(mk({ lastHeartbeatAt: S }), S + 901_000, 900_000)).toBe(true);
    expect(E.isStale(mk({ lastHeartbeatAt: S }), S + 899_000, 900_000)).toBe(false);
    expect(E.isStale(E.pauseTimer(mk(), S), S + 1e9, 900_000)).toBe(false);
  });
  it('offers stop now only when the gap is under 12 hours', () => {
    expect(E.recoveryChoices(mk(), S + 11 * E.HOUR).stopNow).toBe(true);
    expect(E.recoveryChoices(mk(), S + 12 * E.HOUR).stopNow).toBe(false);
    expect(E.recoveryChoices(mk(), S + 99 * E.HOUR)).toMatchObject({ stopAtLastSeen: true, discard: true });
  });
});

describe('worklog of a stop', () => {
  it('keeps one worklog on the start day for an overnight session', () => {
    const late = Date.UTC(2026, 11, 7, 23, 0, 0);
    const t = E.newTimer({ id: 'x', issue, now: late, tz: 'UTC' });
    const w = E.worklogOf(t, late + 4 * E.HOUR);
    expect(w.startedOn).toBe('2026-12-07');
    expect(w.seconds).toBe(4 * 3600);
  });
  it('uses the workspace time zone for the day (not the user or UTC)', () => {
    const t = E.newTimer({ id: 'x', issue, now: Date.UTC(2026, 11, 7, 2, 30), tz: 'America/Los_Angeles' });
    expect(t.startedOn).toBe('2026-12-06');
    expect(E.newTimer({ id: 'y', issue, now: Date.UTC(2026, 11, 7, 2, 30), tz: 'Asia/Kolkata' }).startedOn).toBe('2026-12-07');
  });
  it('has at least 1 second, flags under 60 s, and refuses above 604,800 s', () => {
    expect(E.worklogOf(mk(), S).seconds).toBe(1);
    expect(E.worklogOf(mk(), S + 59_000).short).toBe(true);
    expect(E.worklogOf(mk(), S + 60_000).short).toBe(false);
    expect(E.worklogOf(mk(), S + 604_801_000)).toEqual({ error: 'timer.too_long' });
    expect(E.worklogOf(mk(), S + 604_800_000).seconds).toBe(604800);
  });
  it('carries description and billable (default billable)', () => {
    expect(E.worklogOf(mk(), S + 90_000, { description: 'x' })).toMatchObject({ description: 'x', billable: true, timerId: 'tm-1' });
    expect(E.worklogOf(mk(), S + 90_000, { billable: false }).billable).toBe(false);
  });
});

describe('limits and history', () => {
  it('allows 5 active timers, then too many; stopped ones do not count', () => {
    const items = Array.from({ length: 5 }, (_, i) => mk({ id: `t${i}` }));
    expect(E.tooMany(items)).toBe(true);
    expect(E.tooMany([...items.slice(0, 4), E.stopped(items[4], S, 'wl-1')])).toBe(false);
    expect(E.tooMany(items.slice(0, 4))).toBe(false);
  });
  it('keeps 30 days of history, newest first, and always the active timers', () => {
    const old = E.stopped(mk({ id: 'old', startedAt: S - 40 * 24 * E.HOUR }), S - 40 * 24 * E.HOUR + 1000, 'w');
    const recent = E.stopped(mk({ id: 'rec', startedAt: S - E.HOUR }), S, 'w2');
    const live = mk({ id: 'live', startedAt: S - 50 * 24 * E.HOUR });
    expect(E.history([old, recent, live], S).map((t) => t.id)).toEqual(['rec', 'live']);
  });
});
