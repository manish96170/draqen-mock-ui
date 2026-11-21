import { useEffect, useSyncExternalStore } from 'react';
import { TransportRouter } from './router.js';
import { PollTransport, PushTransport } from './transports.js';
import { createElection, createRelay } from './leader.js';

export const router = new TransportRouter({ poll: new PollTransport(), push: new PushTransport(), election: createElection(), relay: createRelay() });

/** The only API feature code uses: subscribe to a channel (scope = team id or 'ws'); the transport is not its business. */
export function useRealtime(channel, scope, handler) {
  useEffect(() => router.subscribe(channel, scope, handler), [channel, scope, handler]);
}

let snap = router.status();
const sub = (f) => router.onStatus((s) => { snap = s; f(); });
export const useRealtimeStatus = () => useSyncExternalStore(sub, () => snap);
