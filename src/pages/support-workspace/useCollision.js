import { useMemo, useState } from 'react';
import { usePresence } from '../../ui-kit/PresenceBar/index.jsx';

/** Simulated collision: every third ticket has a colleague composing a reply; sending an external reply then needs confirmation ("send anyway"). */
export function useCollision(id, me) {
  const bots = useMemo(() => (Number(id?.slice(3)) % 3 === 0 ? [me.id === 'm-8' ? { id: 'm-7', name: 'Sam Reyes' } : { id: 'm-8', name: 'Priya Nair' }] : []), [id, me.id]);
  const { peers } = usePresence(`ticket-${id}`, me, bots);
  const [held, hold] = useState(null);
  return { other: peers[0] || null, held, hold, release: () => hold(null) };
}
