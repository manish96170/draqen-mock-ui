import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import REVIEWS_SEED from '../data/seeds/reviews.js';
import { handleOf } from '../data/review/accounts.js';
import { PROVIDERS } from '../data/review/providers.js';
import { usePersistentState } from './usePersistentState.js';
import { personaById } from '../personas/index.js';
import { sel } from './selectors.js';

/** Per-user provider tokens (F29 8.4). Seed status + a persisted overlay; people can only change their own. */
export function useReviewAccounts() {
  const [over, setOver] = usePersistentState('reviews.accounts', {});
  const me = personaById(useSelector((s) => s.settings.persona)).memberId;
  const members = useSelector(sel.members.selectAll);
  const status = useCallback((memberId, provider) => over[memberId]?.[provider] ?? REVIEWS_SEED.accounts[memberId]?.[provider] ?? 'none', [over]);
  const set = useCallback((provider, value) => setOver((o) => ({ ...o, [me]: { ...o[me], [provider]: value } })), [me, setOver]);
  const people = useMemo(() => members.filter((m) => REVIEWS_SEED.accounts[m.id]).slice(0, 8), [members]);
  return {
    me, people, providers: Object.values(PROVIDERS), status, handle: (m, p) => handleOf(m.name, p),
    mine: (provider) => (me ? status(me, provider) : 'none'),
    connect: (provider) => set(provider, 'active'), disconnect: (provider) => set(provider, 'none'),
  };
}
