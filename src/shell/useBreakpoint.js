import { useEffect, useState } from 'react';

/** 'phone' (<=640), 'tablet' (<=900) or 'desktop', measured on the app root (embed-safe, not the viewport). */
export function useBreakpoint(ref) {
  const [bp, setBp] = useState('desktop');
  useEffect(() => {
    const el = ref.current?.closest('.dq-root') || ref.current;
    if (!el) return undefined;
    const read = () => { const w = el.getBoundingClientRect().width; setBp(w <= 640 ? 'phone' : w <= 900 ? 'tablet' : 'desktop'); };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return bp;
}
