import { useRef, useState } from 'react';
import { toDay, toIso, D } from './dates.js';
import { useAnnounce } from '../_core/announce.js';

/** Pointer drag (move / resize start / resize end) with live preview; commits once on release. */
export function useBarDrag(ppd, onChange) {
  const [live, setLive] = useState(null);
  const st = useRef(null);
  const say = useAnnounce();
  const start = (e, row, mode) => {
    if (!onChange || e.button) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    st.current = { x: e.clientX, id: row.id, mode, s: toDay(row.start), e: toDay(row.end), d: 0 };
  };
  const calc = (r, d) => ({ start: toIso(r.mode === 'end' ? r.s : r.s + d), end: toIso(r.mode === 'start' ? r.e : Math.max(r.e + d, r.s + 1)) });
  const move = (e) => {
    const r = st.current; if (!r) return;
    r.d = Math.round((e.clientX - r.x) / ppd);
    setLive({ id: r.id, ...calc(r, r.d) });
  };
  const end = () => {
    const r = st.current; st.current = null; setLive(null);
    if (r && r.d) { const next = calc(r, r.d); onChange(r.id, next); say('moved_date', { item: r.id, ...next }); }
  };
  const keys = (e, row) => {
    if (!onChange || !e.altKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const d = (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 7 : 1);
    const next = { start: toIso(toDay(row.start) + d), end: toIso(toDay(row.end) + d) };
    onChange(row.id, next);
    say('moved_date', { item: row.name || row.id, ...next });
  };
  return { live, bind: (row, mode = 'move') => ({ onPointerDown: (e) => start(e, row, mode), onPointerMove: move, onPointerUp: end, onPointerCancel: end }), keys, D };
}
