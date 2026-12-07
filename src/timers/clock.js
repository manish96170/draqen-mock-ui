import { loadPersisted } from '../store/usePersistentState.js';

export const KEY = 'timers';
export const INIT = { items: [], skewMs: 0, seq: 0 };

/**
 * Monotonic clock for timers: the wall clock is read once (and again when the tab becomes visible, so a sleeping laptop does not lose time);
 * between those moments `performance.now()` ticks, so changing the system clock cannot bend a running timer. `skewMs` is a review-toolbar aid that moves the clock forward.
 */
let base = Date.now() - performance.now();
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) base = Date.now() - performance.now(); });
export const now = () => Math.round(base + performance.now()) + (loadPersisted(KEY, INIT).skewMs || 0);

/** The workspace time zone (a constant in the mock). */
export const WORKSPACE_TZ = 'UTC';
