import { useEffect, useRef } from 'react';

/**
 * Roving tabindex for a group of controls marked `data-rv` (one tab stop, arrow keys move inside it).
 * `cols` > 0 makes it a grid (Up and Down move by a row); otherwise Up/Left go back and Down/Right forward. The first control starts as the tab stop.
 */
export function useRoving(cols = 0) {
  const ref = useRef(null);
  const items = () => [...(ref.current?.querySelectorAll('[data-rv]') || [])];
  const mark = (to) => items().forEach((el) => el.setAttribute('tabindex', el === to ? '0' : '-1'));
  useEffect(() => { const l = items(); if (l.length && !l.some((el) => el.getAttribute('tabindex') === '0')) mark(l[0]); });
  const onKeyDown = (e) => {
    const l = items();
    const i = l.indexOf(e.target.closest?.('[data-rv]'));
    if (i < 0) return;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols || 1, ArrowUp: -(cols || 1) }[e.key];
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : step == null ? null : Math.max(0, Math.min(l.length - 1, i + step));
    if (n == null) return;
    e.preventDefault(); mark(l[n]); l[n].focus();
  };
  return { ref, onKeyDown, onFocus: (e) => { const t = e.target.closest?.('[data-rv]'); if (t) mark(t); } };
}
