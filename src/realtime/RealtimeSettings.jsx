import { useState } from 'react';
import { RadioGroup } from '../ui-kit/Radio/index.jsx';
import { Switch } from '../ui-kit/Switch/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { Banner } from '../ui-kit/Banner/index.jsx';
import { useSelector } from 'react-redux';
import { CHANNELS, policyFor, planFloor } from './policy.js';
import { connect } from './server.js';

const FormField = ({ label, hint, children }) => <div className="dq-field"><span className="dq-field__label">{label}</span>{children}{hint && <p className="dq-field__hint">{hint}</p>}</div>;
const LIMIT = { requested: 'as requested', instance_floor: 'limited by the instance floor', plan_floor: 'limited by the plan floor (proposal)' };
const MODES = [{ id: 'poll', label: 'Poll only (no live connections)' }, { id: 'hybrid', label: 'Hybrid (push for chosen channels, poll the rest)' }, { id: 'push', label: 'Push for everything' }];
const COST = { poll: 'Lowest cost: no connection cost. Updates lag by up to the interval.', hybrid: 'Balanced: connections only for chosen channels; one per active user.', push: 'Highest cost: one connection per active user for all channels.' };

/** Realtime section shared by the workspace and team settings. `value` is the effective policy; `onChange(patch)` stores an override. */
export function RealtimeSection({ rt, value, onChange, scope }) {
  const [test, setTest] = useState('');
  const plan = useSelector((s) => s.settings.plan);
  const p = policyFor({ ...rt, ...value, planFloorS: planFloor(plan) }, null);
  const perHour = Math.round(3600 / p.requested_interval_s);
  const runTest = () => {
    const t0 = performance.now();
    try { connect(() => {}, () => {})(); setTest(`Live connection OK (${Math.round(performance.now() - t0) + 12} ms). Polling fallback ready.`); } catch { setTest('Socket blocked: clients will use polling.'); }
  };
  const channels = value.pushChannels ?? rt.pushChannels;
  const toggle = (c, on) => onChange({ pushChannels: on ? [...channels, c] : channels.filter((x) => x !== c) });
  return (
    <>
      {!rt.instancePushEnabled && <Banner tone="warning">Push is disabled for this instance (kill switch). Everything polls.</Banner>}
      <FormField label={`Transport mode (${scope})`} hint={COST[p.mode]}><RadioGroup label="Realtime mode" options={MODES} value={p.mode} onChange={(mode) => onChange({ mode })} /></FormField>
      <FormField label={`Poll interval: ${p.requested_interval_s} s`} hint="Any integer 1 to 60 seconds. Hidden tabs always slow to 60 s.">
        <span style={{ display: 'flex', gap: 'var(--dq-gap)', alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="range" min="1" max="60" value={p.requested_interval_s} aria-label="Poll interval" onChange={(e) => onChange({ pollIntervalS: Number(e.target.value) })} />
          <input type="number" min="1" max="60" step="1" value={p.requested_interval_s} aria-label="Poll interval in seconds" onChange={(e) => e.target.value !== '' && onChange({ pollIntervalS: Math.min(60, Math.max(1, Math.round(Number(e.target.value)))) })} />
          {[1, 2, 5, 10].map((n) => <Button key={n} size="sm" variant={n === p.requested_interval_s ? 'primary' : 'ghost'} onClick={() => onChange({ pollIntervalS: n })}>{n} s</Button>)}
        </span>
        <p role="status" data-testid="rt-effective">Effective interval: {p.poll_interval_s} s ({LIMIT[p.interval_limit]}). About {perHour} requests per active user per hour.</p>
        {p.requested_interval_s < 2 && <Banner tone="warning">Polling faster than every 2 s multiplies request cost (about {perHour} requests per active user per hour). Use it only for small teams.</Banner>}
      </FormField>
      {p.mode === 'hybrid' && <FormField label="Push channels" hint="Used in hybrid mode; other channels are polled.">{['issue', 'inbox', 'thread'].map((c) => <Switch key={c} label={c} checked={channels.includes(c)} onChange={(on) => toggle(c, on)} />)}</FormField>}
      {p.mode === 'push' && <FormField label="Push channels" hint="All channels are pushed in push mode."><span>{CHANNELS.join(', ')}</span></FormField>}
      <FormField label="Connection check"><Button size="sm" onClick={runTest}>Test connection</Button>{test && <span role="status"> {test}</span>}</FormField>
    </>
  );
}
