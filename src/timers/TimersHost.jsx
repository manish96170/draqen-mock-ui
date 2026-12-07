import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { useHostConfig } from '../shell/hostConfig.js';
import { api } from '../mock-api/index.js';
import { now } from './clock.js';
import { useTimers } from './useTimers.js';
import { useTick } from './useTick.js';
import { StopDialog } from './StopDialog.jsx';
import { IdlePrompt, RecoveryPrompt, StopAll } from './Prompts.jsx';
import { isStale, idleSince, discardIdle, human, recoveryChoices } from './engine.js';

const Ctx = createContext(null);
export const useTimerCtx = () => useContext(Ctx);
const ACTIVITY = ['pointerdown', 'keydown', 'mousemove', 'wheel', 'touchstart'];
const hidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' };

/** Timers of F05b: holds the timers, the heartbeat, idle detection, stale recovery and the stop dialog. Null context when the user has no `worklog.create`, no `time_tracking` entitlement or the host switched timers off. */
export function TimersHost({ children }) {
  const { can, entitled } = useCapabilities();
  const [host] = useHostConfig();
  const offline = useSelector((s) => s.settings.offline);
  const toast = useToast();
  const enabled = can('worklog.create') && entitled('time_tracking') && host.timersEnabled !== false;
  const T = useTimers({ offline });
  const [said, setSaid] = useState('');
  const [stopping, setStopping] = useState(null);
  const [idle, setIdle] = useState(null);
  const activity = useRef(now());
  const idleAt = useRef(null);
  const blocked = useRef(false);
  const idleMs = (host.timerIdleSeconds ?? 600) * 1000, staleMs = (host.timerStaleSeconds ?? 900) * 1000, beatMs = Math.max(1, host.timerHeartbeatSeconds ?? 60) * 1000;
  const running = T.active.some((t) => t.state === 'running');
  const t0 = useTick(enabled && T.active.length > 0, 1000);
  const stale = enabled ? T.active.find((t) => isStale(t, t0, staleMs)) : null;
  blocked.current = !!(idle || stale || stopping);

  const say = useCallback((m) => setSaid(m), []);
  const logged = useCallback((r, key) => { if (r?.error) toast.push({ title: r.error === 'timer.too_long' ? 'This timer ran longer than 7 days and cannot be logged.' : `Could not log time: ${r.message || r.error}`, kind: 'error' }); else { toast.push({ title: `Logged ${human(r.seconds)} on ${key}${r.pendingSync ? ' (not synced)' : ''}` }); say(`Timer stopped on ${key}. ${human(r.seconds)} logged.`); } return r; }, [toast, say]);
  const stopAt = useCallback(async (t, endAt, form = {}) => logged(await T.stop(t.id, { endAt, ...form }), t.issueKey), [T, logged]);

  useEffect(() => {
    if (!enabled) return undefined;
    const h = setInterval(() => T.beatAll((t) => isStale(t, now(), staleMs)), beatMs);
    return () => clearInterval(h);
  }, [enabled, beatMs, staleMs, T.beatAll]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { activity.current = now(); idleAt.current = null; }, [T.skewMs]);
  useEffect(() => {
    if (!enabled) return undefined;
    const onAct = () => {
      if (blocked.current) return;
      if (idleAt.current != null) { setIdle({ since: idleAt.current, returnedAt: now() }); idleAt.current = null; } else activity.current = now();
    };
    const tick = setInterval(() => { if (!blocked.current && running && idleAt.current == null) idleAt.current = idleSince(activity.current, now(), idleMs); if (!running) activity.current = now(); }, 500);
    ACTIVITY.forEach((e) => window.addEventListener(e, onAct, { passive: true }));
    document.addEventListener('visibilitychange', onAct);
    return () => { clearInterval(tick); ACTIVITY.forEach((e) => window.removeEventListener(e, onAct)); document.removeEventListener('visibilitychange', onAct); };
  }, [enabled, running, idleMs]);
  useEffect(() => {
    if (offline) return;
    T.markSynced();
    api.worklogs.mine().then((rows) => { const ids = rows.filter((w) => w.pendingSync).map((w) => w.id); if (ids.length) api.worklogs.markSynced(ids); }).catch(() => {});
  }, [offline]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo(() => (enabled ? {
    ...T, offline, say,
    start: (issue) => { const id = T.start(issue); if (id) say(`Timer started on ${issue.key}.`); return id; },
    pause: (t) => { T.pause(t.id); say(`Timer paused on ${t.issueKey}.`); },
    resume: (t) => { T.resume(t.id); say(`Timer resumed on ${t.issueKey}.`); },
    discard: (t) => { T.discard(t.id); say(`Timer on ${t.issueKey} discarded.`); },
    openStop: (t) => setStopping({ ids: [t.id], endAt: now() }),
    stopAll: () => setStopping({ ids: T.active.map((t) => t.id), endAt: now(), all: true }),
  } : null), [enabled, T, offline, say]);

  const stopTimer = stopping && !stopping.all ? T.items.find((t) => t.id === stopping.ids[0]) : null;
  const resolveIdle = async (kind) => {
    const { since, returnedAt } = idle;
    setIdle(null); activity.current = now();
    const live = T.active.filter((t) => t.state === 'running');
    if (kind === 'continue') live.forEach((t) => T.update(t.id, (x) => discardIdle(x, since, returnedAt)));
    if (kind === 'stop') for (const t of live) await stopAt(t, since);
  };
  return (
    <Ctx.Provider value={value}>
      {children}
      {enabled && <div role="status" aria-live="polite" style={hidden}>{said}</div>}
      {enabled && stopTimer && stopTimer.state !== 'stopped' && <StopDialog timer={stopTimer} endAt={stopping.endAt} onClose={() => setStopping(null)} onConfirm={async (f) => { const r = await stopAt(stopTimer, stopping.endAt, f); if (!r.error) setStopping(null); return r; }} />}
      {enabled && stopping?.all && <StopAll timers={T.active} endAt={stopping.endAt} onClose={() => setStopping(null)} onConfirm={async () => { for (const t of T.active) await stopAt(t, stopping.endAt); setStopping(null); }} />}
      {enabled && idle && !stale && <IdlePrompt since={idle.since} returnedAt={idle.returnedAt} count={T.active.filter((t) => t.state === 'running').length} onKeep={() => { setIdle(null); activity.current = now(); }} onContinue={() => resolveIdle('continue')} onStop={() => resolveIdle('stop')} />}
      {enabled && stale && <RecoveryPrompt timer={stale} now={t0} onDiscard={() => T.discard(stale.id)} onStopAtLastSeen={() => stopAt(stale, stale.lastHeartbeatAt)} onStopNow={() => recoveryChoices(stale, now()).stopNow && stopAt(stale, now())} />}
    </Ctx.Provider>
  );
}
