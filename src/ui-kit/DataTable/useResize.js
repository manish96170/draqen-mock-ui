import { useCallback, useState } from 'react';

/** Column widths + pointer-drag resize. */
export function useResize(columns) {
  const [w, setW] = useState(() => Object.fromEntries(columns.map((c) => [c.id, c.width || 160])));
  const start = useCallback((e, id) => {
    e.preventDefault();
    const x0 = e.clientX, w0 = w[id];
    const dir = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1;
    const move = (ev) => setW((p) => ({ ...p, [id]: Math.max(56, w0 + dir * (ev.clientX - x0)) }));
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  }, [w]);
  return [{ ...Object.fromEntries(columns.map((c) => [c.id, c.width || 160])), ...w }, start];
}
