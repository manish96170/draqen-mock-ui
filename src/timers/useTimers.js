import { useCallback, useMemo, useRef } from 'react';
import { usePersistentState, loadPersisted, savePersisted } from '../store/usePersistentState.js';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { api } from '../mock-api/index.js';
import { KEY, INIT, now, WORKSPACE_TZ } from './clock.js';
import * as E from './engine.js';

const patchItem = (st, id, fn) => ({ ...st, items: st.items.map((t) => (t.id === id ? fn(t) : t)) });
/** Review toolbar aid: move the timer clock forward; `beat` also refreshes the heartbeat of running timers (the tab stayed open). */
export function advanceClock(ms, beat = true) {
  const st = loadPersisted(KEY, INIT);
  const next = { ...st, skewMs: (st.skewMs || 0) + ms };
  const at = now() + ms;
  savePersisted(KEY, beat ? { ...next, items: next.items.map((t) => E.beat(t, at)) } : next);
}

/** Timers of the signed-in user (client state, persisted): start, pause, resume, stop (one worklog), discard. The mock keeps no server copy. */
export function useTimers({ offline = false } = {}) {
  const [st, setSt] = usePersistentState(KEY, INIT);
  const toast = useToast();
  const inflight = useRef(new Set());
  const items = st.items;
  const update = useCallback((id, fn) => setSt((s) => patchItem(s, id, fn)), [setSt]);
  const start = useCallback((issue) => {
    const cur = loadPersisted(KEY, INIT);
    if (cur.items.some((t) => E.isActive(t) && t.issueId === issue.id)) return null;
    if (E.tooMany(cur.items)) { toast.push({ title: `Too many timers: at most ${E.MAX_TIMERS} can run at once. Stop one first.`, kind: 'error' }); return null; }
    const id = `tm-${cur.seq + 1}`;
    setSt({ ...cur, seq: cur.seq + 1, items: [...cur.items, E.newTimer({ id, issue, now: now(), tz: WORKSPACE_TZ, synced: !offline })] });
    return id;
  }, [setSt, toast, offline]);
  const pause = useCallback((id) => update(id, (t) => E.pauseTimer(t, now())), [update]);
  const resume = useCallback((id) => update(id, (t) => E.resumeTimer(t, now())), [update]);
  const discard = useCallback((id) => update(id, (t) => (E.isActive(t) ? E.discarded(t, now()) : t)), [update]);
  /** Stop: exactly one worklog through `api.worklogs.create`, the same call as manual entry. Resolves to the worklog, or `{error}`. */
  const stop = useCallback(async (id, { endAt, ...form } = {}) => {
    const t = loadPersisted(KEY, INIT).items.find((x) => x.id === id);
    if (!t || !E.isActive(t) || inflight.current.has(id)) return { error: 'timer.already_stopped' };
    const end = endAt ?? now();
    const w = E.worklogOf(t, end, form);
    if (w.error) return w;
    inflight.current.add(id);
    try {
      const row = await api.worklogs.create({ issueId: t.issueId, seconds: w.seconds, startedAt: w.startedAt, startedOn: w.startedOn, description: w.description, billable: w.billable, originSource: 'timer', timerId: t.id });
      update(id, (x) => E.stopped(x, end, row.id));
      return row;
    } catch (e) { return { error: e.code || 'internal', message: e.message }; } finally { inflight.current.delete(id); }
  }, [update]);
  const beatAll = useCallback((skip = () => false) => setSt((s) => ({ ...s, items: s.items.map((t) => (skip(t) ? t : E.beat(t, now()))) })), [setSt]);
  const markSynced = useCallback(() => setSt((s) => ({ ...s, items: s.items.map((t) => (t.synced ? t : { ...t, synced: true })) })), [setSt]);
  const active = useMemo(() => items.filter(E.isActive), [items]);
  return { items, skewMs: st.skewMs || 0, active, start, pause, resume, stop, discard, update, beatAll, markSynced };
}
