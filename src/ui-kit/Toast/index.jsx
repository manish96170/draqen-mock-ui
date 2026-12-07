import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Button } from '../Button/index.jsx';
import { Icon } from '../Icon/index.jsx';
import './styles.css';

const ToastContext = createContext({ push: () => {}, undoLast: () => false });
export const useToast = () => useContext(ToastContext);

/** Provider + live region. `push({title, kind, undo, duration})`; Mod+Z calls `undoLast()`. */
export function ToastProvider({ children, undoLabel = 'Undo' }) {
  const [items, setItems] = useState([]);
  const seq = useRef(0);
  const timers = useRef(new Map());
  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id)?.h); timers.current.delete(id);
    setItems((l) => l.filter((t) => t.id !== id));
  }, []);
  const arm = useCallback((id, ms) => { timers.current.set(id, { left: ms, at: Date.now(), h: setTimeout(() => dismiss(id), ms) }); }, [dismiss]);
  /** Hover or keyboard focus pauses auto-dismiss (WCAG 2.2.1); leaving restarts with the time that was left. */
  const hold = useCallback((on) => timers.current.forEach((e, id) => {
    if (on) { clearTimeout(e.h); e.left -= Date.now() - e.at; e.h = 0; } else if (!e.h) arm(id, Math.max(e.left, 1500));
  }), [arm]);
  const push = useCallback((t) => {
    const id = ++seq.current;
    setItems((l) => [...l.slice(-3), { kind: 'info', ...t, id }]);
    const d = t.duration ?? (t.undo ? 8000 : 4000);
    if (d > 0) arm(id, d);
    return id;
  }, [arm]);
  const undoLast = useCallback(() => {
    const t = items.findLast((x) => x.undo);
    if (!t) return false;
    t.undo(); dismiss(t.id); return true;
  }, [items, dismiss]);
  const value = useMemo(() => ({ push, dismiss, undoLast }), [push, dismiss, undoLast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="dq-toasts" role="region" aria-label="Notifications" aria-live="polite" onMouseEnter={() => hold(true)} onMouseLeave={() => hold(false)} onFocus={() => hold(true)} onBlur={() => hold(false)}>
        {items.map((t) => (
          <div key={t.id} className={`dq-toast dq-toast--${t.kind}`}>
            <Icon name={t.kind === 'error' ? 'warning' : t.kind === 'success' ? 'check' : 'info'} />
            <span className="dq-toast__text">{t.title}</span>
            {t.action && <Button size="sm" variant="ghost" onClick={() => { t.action.onClick(); dismiss(t.id); }}>{t.action.label}</Button>}
            {t.undo && <Button size="sm" variant="ghost" onClick={() => { t.undo(); dismiss(t.id); }}>{undoLabel}</Button>}
            <button className="dq-toast__x" aria-label="Dismiss" onClick={() => dismiss(t.id)}><Icon name="x" size={12} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
