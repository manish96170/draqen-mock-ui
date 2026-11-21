import { useState, useCallback } from 'react';

/** Controlled/uncontrolled state helper. */
export function useControllable(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = useCallback((v) => {
    if (!controlled) setInner(v);
    onChange?.(v);
  }, [controlled, onChange]);
  return [current, set];
}
