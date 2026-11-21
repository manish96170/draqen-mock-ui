import { Chip } from '../ui-kit/Chip/index.jsx';
import { Tooltip } from '../ui-kit/Tooltip/index.jsx';
import { useRealtimeStatus } from './index.js';

export const statusLabel = (s) => (s.state === 'live' ? 'Live' : s.state === 'offline' ? 'Offline' : s.state === 'polling' ? `Polling ${s.intervalS}s` : 'Connecting');
const tip = (s) => ({
  live: s.mixed ? 'Push for issue, inbox and thread; other lists are polled.' : 'Updates arrive over a live connection.',
  polling: s.limit && s.limit !== 'requested' && !s.fallback ? `Polling every ${s.intervalS} s (${({ instance_floor: 'instance floor', plan_floor: 'plan floor', load_hint: 'server back-off' })[s.limit]} applied).` : s.fallback ? 'Live connection unavailable (blocked or failing). Polling instead; retrying in the background.' : s.hidden ? 'Tab hidden: polling slowed to 60 s.' : 'Polling for changes at the workspace interval.',
  offline: 'You are offline. Changes are queued and sync when you reconnect.', connecting: 'Connecting.',
}[s.state]) + (s.leader === false ? ' Another tab holds the connection.' : '');

/** Shell status chip: Live / Polling Ns / Offline, with a tooltip. */
export function RealtimeChip() {
  const s = useRealtimeStatus();
  const tone = s.state === 'live' ? 'success' : s.state === 'offline' || s.fallback ? 'warning' : 'neutral';
  return <Tooltip label={tip(s)}><Chip tone={tone} data-testid="rt-chip" tabIndex={0} aria-label={`Realtime: ${statusLabel(s)}. ${tip(s)}`}>{statusLabel(s)}</Chip></Tooltip>;
}
