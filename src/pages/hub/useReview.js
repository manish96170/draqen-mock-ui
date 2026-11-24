import { useCallback, useMemo } from 'react';
import { usePersistentState } from '../../store/usePersistentState.js';

const EMPTY = { done: false, note: '' };

/** Per-artifact review state (`{ [cardId]: { done, note } }`) kept in the kv store via the shared persistence helper. */
export function useReview(cards) {
  const [state, setState] = usePersistentState('hub.review', {});
  const get = useCallback((id) => state[id] || EMPTY, [state]);
  const update = useCallback((id, patch) => setState((s) => ({ ...s, [id]: { ...EMPTY, ...s[id], ...patch } })), [setState]);
  const clear = useCallback(() => setState({}), [setState]);
  const done = useMemo(() => cards.filter((c) => state[c.id]?.done).length, [cards, state]);
  return { get, update, clear, done, total: cards.length, state };
}
