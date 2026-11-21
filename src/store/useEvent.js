import { useCallback, useRef } from 'react';

/** Stable function identity that always calls the latest closure (keeps memo'd rows from re-rendering). */
export function useEvent(fn) {
  const ref = useRef(fn);
  ref.current = fn;
  return useCallback((...a) => ref.current(...a), []);
}
