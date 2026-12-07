/** Timer arithmetic and rules of F05b section 4. Pure: every function takes the clock as an argument. Times are epoch milliseconds. */
export const MAX_TIMERS = 5;
export const MAX_SECONDS = 604800;
export const SHORT_SECONDS = 60;
export const STALE_STOP_NOW_MAX_MS = 12 * 3600e3;
export const HOUR = 3600e3;

export const isActive = (t) => t.state === 'running' || t.state === 'paused';

/** now - start - paused so far - the pause in progress - idle time the user discarded. Never negative. */
export const elapsedMs = (t, now) => Math.max(0, now - t.startedAt - t.pausedTotalMs - (t.pausedAt ? Math.max(0, now - t.pausedAt) : 0) - t.idleDiscardMs);
export const elapsedSeconds = (t, now) => Math.floor(elapsedMs(t, now) / 1000);

/** 3725 -> "1:02:05" (hours without padding, so long sessions stay readable). */
export const clock = (sec) => `${Math.floor(sec / 3600)}:${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
export const human = (sec) => (sec < 60 ? `${sec} s` : `${Math.floor(sec / 3600) ? `${Math.floor(sec / 3600)} h ` : ''}${Math.floor((sec % 3600) / 60)} min${sec % 60 && sec < 3600 ? ` ${sec % 60} s` : ''}`);

/** Calendar day of an instant in a time zone (the workspace zone at the start, B50-5). */
export function dayIn(ms, timeZone = 'UTC') {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
}

export const newTimer = ({ id, issue, now, tz, clientId = 'tab', synced = true }) => ({
  id, issueId: issue.id, issueKey: issue.key, title: issue.title, state: 'running', startedAt: now, startedOn: dayIn(now, tz), pausedTotalMs: 0, pausedAt: null,
  lastHeartbeatAt: now, idleDiscardMs: 0, description: '', billable: null, worklogId: null, clientId, synced, endedAt: null,
});

export const tooMany = (items, max = MAX_TIMERS) => items.filter(isActive).length >= max;
export const pauseTimer = (t, now) => (t.state === 'running' ? { ...t, state: 'paused', pausedAt: now } : t);
export const resumeTimer = (t, now) => (t.state === 'paused' ? { ...t, state: 'running', pausedTotalMs: t.pausedTotalMs + Math.max(0, now - t.pausedAt), pausedAt: null, lastHeartbeatAt: now } : t);
export const beat = (t, now) => (t.state === 'running' ? { ...t, lastHeartbeatAt: now } : t);

/** A running timer with no heartbeat for the stale limit needs the recovery prompt. A paused timer is never stale (rule 7). */
export const isStale = (t, now, staleMs) => t.state === 'running' && now - t.lastHeartbeatAt > staleMs;

/** Choices of the recovery prompt: stop at last seen, stop now only under 12 hours, discard (rule 5). */
export const recoveryChoices = (t, now) => ({ stopAtLastSeen: true, stopNow: now - t.lastHeartbeatAt < STALE_STOP_NOW_MAX_MS, discard: true });

/** The instant the idle time started, or null while the user is active (or the check is off). */
export const idleSince = (lastActivity, now, idleMs) => (idleMs > 0 && now - lastActivity >= idleMs ? lastActivity : null);

/** Discard idle time and continue: the idle span counts as discarded, never more than the time that elapsed (rule 4). */
export function discardIdle(t, since, now) {
  const span = Math.max(0, Math.min(now - since, elapsedMs(t, now)));
  return { ...t, idleDiscardMs: t.idleDiscardMs + span };
}

/**
 * The single worklog a stop produces (rule 6): whole seconds rounded down, at least 1, started_on = the day of the start in the workspace zone, so an overnight session stays one worklog.
 * Returns `{ error: 'timer.too_long' }` above 604,800 s; `short` is true below 60 s (the UI asks to confirm).
 */
export function worklogOf(t, endAt, form = {}) {
  const seconds = Math.max(1, elapsedSeconds(t, endAt));
  if (seconds > MAX_SECONDS) return { error: 'timer.too_long' };
  return { seconds, short: seconds < SHORT_SECONDS, startedAt: t.startedAt, startedOn: t.startedOn, description: form.description ?? t.description ?? '', billable: form.billable ?? t.billable ?? true, timerId: t.id };
}

export const stopped = (t, endAt, worklogId) => ({ ...t, state: 'stopped', endedAt: endAt, worklogId, pausedAt: null });
export const discarded = (t, now) => ({ ...t, state: 'discarded', endedAt: now, pausedAt: null });

/** History of the last 30 days, newest first (page "My time"). Active timers are listed too. */
export const history = (items, now, days = 30) => items.filter((t) => isActive(t) || now - (t.endedAt ?? t.startedAt) <= days * 24 * HOUR).sort((a, b) => b.startedAt - a.startedAt);
