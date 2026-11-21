import { useCallback, useEffect, useRef, useState } from 'react';

const clamp = (v) => Math.min(8, Math.max(0.1, v));

/** Pan (drag / arrow keys) and zoom (buttons, +/-/0, ctrl+wheel) for a sized SVG inside a viewport element. */
export function usePanZoom(viewRef, contentRef, deps) {
  const [t, setT] = useState({ x: 0, y: 0, k: 1 });
  const drag = useRef(null);
  const size = () => {
    const svg = contentRef.current?.querySelector('svg');
    const vb = svg?.viewBox?.baseVal;
    return vb && vb.width ? { w: vb.width, h: vb.height } : { w: svg?.clientWidth || 1, h: svg?.clientHeight || 1 };
  };
  const fit = useCallback(() => {
    const v = viewRef.current; if (!v) return;
    const { w, h } = size();
    const k = clamp(Math.min((v.clientWidth - 24) / w, (v.clientHeight - 24) / h, 1.5));
    setT({ k, x: (v.clientWidth - w * k) / 2, y: (v.clientHeight - h * k) / 2 });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const zoom = useCallback((f, cx, cy) => setT((p) => {
    const v = viewRef.current; const k = clamp(p.k * f);
    const px = cx ?? (v ? v.clientWidth / 2 : 0), py = cy ?? (v ? v.clientHeight / 2 : 0);
    return { k, x: px - ((px - p.x) / p.k) * k, y: py - ((py - p.y) / p.k) * k };
  }), [viewRef]);
  useEffect(() => { const id = requestAnimationFrame(fit); return () => cancelAnimationFrame(id); }, [fit, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const v = viewRef.current; if (!v) return undefined;
    const wheel = (e) => { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); const r = v.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top); };
    v.addEventListener('wheel', wheel, { passive: false });
    return () => v.removeEventListener('wheel', wheel);
  }, [viewRef, zoom]);
  const handlers = {
    onPointerDown: (e) => { if (e.button !== 0) return; drag.current = { x: e.clientX - t.x, y: e.clientY - t.y }; e.currentTarget.setPointerCapture?.(e.pointerId); },
    onPointerMove: (e) => { if (drag.current) setT((p) => ({ ...p, x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })); },
    onPointerUp: () => { drag.current = null; },
    onKeyDown: (e) => {
      const step = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
      if (step) { e.preventDefault(); setT((p) => ({ ...p, x: p.x + step[0], y: p.y + step[1] })); }
      else if (e.key === '+' || e.key === '=') zoom(1.2);
      else if (e.key === '-') zoom(1 / 1.2);
      else if (e.key === '0') fit();
    },
  };
  return { t, fit, zoom, handlers, reset: () => setT((p) => ({ ...p, k: 1 })) };
}
