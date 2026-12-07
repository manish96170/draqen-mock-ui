import { useEffect, useState } from 'react';
import { now } from './clock.js';

/** The monotonic timer clock, refreshed every `ms` while `on`. Components format the value themselves; the text is never a live region. */
export function useTick(on = true, ms = 1000) {
  const [t, setT] = useState(now);
  useEffect(() => {
    if (!on) return undefined;
    setT(now());
    const h = setInterval(() => setT(now()), ms);
    return () => clearInterval(h);
  }, [on, ms]);
  return on ? t : now();
}
