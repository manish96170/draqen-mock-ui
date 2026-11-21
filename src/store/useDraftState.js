import { useCallback, useMemo, useState } from 'react';

const text = (v) => JSON.stringify(v, null, 2);
/** Local draft over a published value: `{ value, set, dirty, changes, before, after, discard, publish }`. */
export function useDraftState(initial) {
  const [published, setPublished] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [changes, setChanges] = useState(0);
  const set = useCallback((next) => { setDraft((d) => (typeof next === 'function' ? next(d) : next)); setChanges((c) => c + 1); }, []);
  const before = useMemo(() => text(published), [published]);
  const after = useMemo(() => text(draft), [draft]);
  return {
    value: draft, set, changes, dirty: before !== after, before, after,
    discard: () => { setDraft(published); setChanges(0); },
    publish: () => { setPublished(draft); setChanges(0); },
  };
}
