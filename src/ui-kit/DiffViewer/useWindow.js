import { useCallback, useEffect, useRef, useState } from 'react';
import { firstRowAt } from './rows.js';

/** Window over variable-height rows: returns [start, end) indexes for the rows intersecting the scroll viewport (+ overscan). */
export function useWindow(rows, overscan = 400) {
  const box = useRef(null);
  const [win, setWin] = useState([0, 60]);
  const raf = useRef(0);
  const update = useCallback(() => {
    const el = box.current;
    if (!el || !rows.length) return;
    const top = Math.max(0, el.scrollTop - overscan), bottom = el.scrollTop + el.clientHeight + overscan;
    const s = firstRowAt(rows, top);
    let e = s;
    while (e < rows.length && rows[e].top < bottom) e++;
    setWin((p) => (p[0] === s && p[1] === e ? p : [s, e]));
  }, [rows, overscan]);
  const onScroll = useCallback(() => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(update); }, [update]);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = 0;
    update();
    const ro = new ResizeObserver(update);
    if (el) ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, [update]);
  return { box, win, onScroll };
}
