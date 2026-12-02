import { useCallback, useMemo, useState } from 'react';

/** Multi-select over an ordered id list; supports shift-range. */
export function useSelection(orderedIds) {
  const [ids, setIds] = useState(() => new Set());
  const [anchor, setAnchor] = useState(null);
  const toggle = useCallback((id, on, range) => {
    setIds((cur) => {
      const next = new Set(cur);
      if (range && anchor && orderedIds.includes(anchor)) {
        const a = orderedIds.indexOf(anchor), b = orderedIds.indexOf(id);
        orderedIds.slice(Math.min(a, b), Math.max(a, b) + 1).forEach((x) => next.add(x));
      } else if (on === undefined ? !next.has(id) : on) next.add(id); else next.delete(id);
      return next;
    });
    setAnchor(id);
  }, [anchor, orderedIds]);
  const selectAll = useCallback(() => setIds(new Set(orderedIds)), [orderedIds]);
  const clear = useCallback(() => setIds(new Set()), []);
  const addMany = useCallback((list) => setIds((cur) => new Set([...cur, ...list])), []);
  return useMemo(() => ({ ids, has: (id) => ids.has(id), toggle, selectAll, clear, addMany, size: ids.size }), [ids, toggle, selectAll, clear, addMany]);
}
