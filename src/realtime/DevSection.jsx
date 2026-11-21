import { useDispatch, useSelector } from 'react-redux';
import { settingsActions } from '../store/index.js';
import { Select } from '../ui-kit/Select/index.jsx';
import { Switch } from '../ui-kit/Switch/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { FormField } from '../ui-kit/FormField/index.jsx';
import { router, useRealtimeStatus } from './index.js';
import { statusLabel } from './Chip.jsx';
import { simulateRemoteActivity } from './sim.js';

const opts = (a) => a.map((x) => ({ id: x, label: x }));

/** Realtime section of the review toolbar: mode, interval, break socket, kill switch, simulated remote activity. */
export default function RealtimeDev() {
  const dispatch = useDispatch();
  const rt = useSelector((s) => s.settings.realtime);
  const st = useRealtimeStatus();
  const setRt = (p) => dispatch(settingsActions.set({ realtime: { ...rt, ...p } }));
  return (
    <>
      <div className="dq-dev__grid">
        <FormField label="Realtime mode"><Select value={rt.mode} onChange={(v) => setRt({ mode: v })} options={opts(['poll', 'hybrid', 'push'])} /></FormField>
        <FormField label={`Poll ${rt.pollIntervalS}s`}><input type="number" min="1" max="60" step="1" value={rt.pollIntervalS} aria-label="Poll interval" onChange={(e) => e.target.value !== '' && setRt({ pollIntervalS: Math.min(60, Math.max(1, Math.round(Number(e.target.value)))) })} /></FormField>
      </div>
      <input type="range" min="1" max="60" value={rt.pollIntervalS} aria-label="Poll interval slider" onChange={(e) => setRt({ pollIntervalS: Number(e.target.value) })} />
      <FormField label={`Instance floor ${rt.minPollIntervalS}s`}><input type="number" min="1" max="60" step="1" value={rt.minPollIntervalS} aria-label="Instance poll floor" onChange={(e) => e.target.value !== '' && setRt({ minPollIntervalS: Math.min(60, Math.max(1, Math.round(Number(e.target.value)))) })} /></FormField>
      <Switch checked={!!rt.breakSocket} onChange={(v) => setRt({ breakSocket: v })} label="Break socket (blocked by proxy)" />
      <Switch checked={rt.instancePushEnabled} onChange={(v) => setRt({ instancePushEnabled: v })} label="realtime.instance_push_enabled" />
      <Button size="sm" onClick={simulateRemoteActivity}>Simulate remote activity</Button>
      <small data-testid="rt-status">{statusLabel(st)}{st.leader === false ? ' (follower tab)' : ''} · fallbacks {router.metrics.fallbacks} · push {router.metrics.events.push} / poll {router.metrics.events.poll}</small>
    </>
  );
}
