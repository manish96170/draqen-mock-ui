import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SHORTCUTS, isChordPrefix, keysOf } from './shortcuts.js';
import { eventKey, isEditable } from './eventKey.js';

const KeymapContext = createContext(null);
export const useKeymap = () => useContext(KeymapContext);

/**
 * Chords (g then i), scopes (global < list < issue), handlers registered by components.
 * Listens on its own wrapper only (keys never fire when focus is outside the app).
 * `onHint(text|null)` shows the pending chord.
 */
export function KeymapProvider({ children, onHint, disabled }) {
  const handlers = useRef(new Map());
  const scopes = useRef(['global']);
  const pending = useRef(null);
  const [, bump] = useState(0);

  const register = useCallback((action, fn) => {
    const l = handlers.current.get(action) || [];
    handlers.current.set(action, [...l, fn]);
    return () => handlers.current.set(action, (handlers.current.get(action) || []).filter((x) => x !== fn));
  }, []);
  const pushScope = useCallback((s) => { scopes.current = [...scopes.current, s]; bump((n) => n + 1); return () => { scopes.current = scopes.current.filter((x, i, a) => !(x === s && i === a.lastIndexOf(s))); bump((n) => n + 1); }; }, []);
  const run = useCallback((action, arg) => { const l = handlers.current.get(action); if (!l?.length) return false; l[l.length - 1](arg); return true; }, []);

  const resolve = (seq) => {
    const active = scopes.current;
    const cands = SHORTCUTS.filter((s) => keysOf(s) === seq && active.includes(s.scope) && handlers.current.get(s.action)?.length);
    return cands.sort((a, c) => active.lastIndexOf(c.scope) - active.lastIndexOf(a.scope))[0];
  };

  const onKeyDown = (e) => {
    if (disabled || e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
    const k = eventKey(e);
    if (!k) return;
    const target = e.composedPath?.()[0] || e.target;
    if ((k === 'enter' || k === 'space') && target?.tagName === 'BUTTON' && target.closest?.('[role=dialog]')) return; // a button inside a popover or dialog keeps its own Enter and Space
    const inField = isEditable(target);
    const seq = pending.current ? `${pending.current} ${k}` : k;
    const hit = resolve(seq);
    if (hit && (!inField || hit.inEditor)) {
      e.preventDefault(); pending.current = null; onHint?.(null); run(hit.action); return;
    }
    if (pending.current) { pending.current = null; onHint?.(null); return; }
    if (!inField && isChordPrefix(k) && SHORTCUTS.some((s) => !s.leader && keysOf(s)?.startsWith(`${k} `) && scopes.current.includes(s.scope))) {
      pending.current = k; onHint?.(`${k.toUpperCase()} …`);
      setTimeout(() => { if (pending.current === k) { pending.current = null; onHint?.(null); } }, 1000);
      e.preventDefault();
    }
  };

  const value = useMemo(() => ({ register, pushScope, run, bindings: SHORTCUTS }), [register, pushScope, run]);
  return <KeymapContext.Provider value={value}><div className="dq-keymap" onKeyDown={onKeyDown}>{children}</div></KeymapContext.Provider>;
}

/** Register a handler for an action while mounted. */
export function useAction(action, fn) {
  const km = useKeymap();
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => km?.register(action, (a) => ref.current(a)), [km, action]);
}

/** Activate a scope (e.g. 'list', 'issue') while mounted. */
export function useKeyScope(scope) {
  const km = useKeymap();
  useEffect(() => km?.pushScope(scope), [km, scope]);
}
