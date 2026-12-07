import { Switch } from '../ui-kit/Switch/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { Input } from '../ui-kit/Input/index.jsx';
import { FormField } from '../ui-kit/FormField/index.jsx';
import { useHostConfig } from '../shell/hostConfig.js';
import { advanceClock } from './useTimers.js';

const H = 3600e3;
/** Review toolbar section for timers (F05b): the setting, the idle, stale and heartbeat limits (seconds in the mock) and a clock that can be moved forward. */
export default function TimersDevSection() {
  const [host, setHost] = useHostConfig();
  const num = (k, label, def) => <FormField label={label}><Input type="number" min="0" value={host[k] ?? def} onChange={(e) => setHost({ ...host, [k]: Math.max(0, Number(e.target.value) || 0) })} /></FormField>;
  return (
    <fieldset style={{ display: 'grid', gap: 6, margin: 0, padding: 8 }}>
      <legend>Timers (mock)</legend>
      <Switch checked={host.timersEnabled !== false} onChange={(v) => setHost({ ...host, timersEnabled: v })} label="Setting: time_tracking.timers_enabled" />
      {num('timerIdleSeconds', 'Idle prompt after (seconds, 0 = off)', 600)}
      {num('timerStaleSeconds', 'Stale after no heartbeat (seconds)', 900)}
      {num('timerHeartbeatSeconds', 'Heartbeat every (seconds)', 60)}
      <div role="group" aria-label="Advance the timer clock" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {[[1, 'beat'], [13, 'beat'], [30, 'beat'], [1, 'asleep'], [13, 'asleep']].map(([h, m]) => <Button key={`${h}${m}`} size="sm" onClick={() => advanceClock(h * H, m === 'beat')}>{`Advance clock +${h} h${m === 'asleep' ? ' (tab closed)' : ''}`}</Button>)}
      </div>
    </fieldset>
  );
}
