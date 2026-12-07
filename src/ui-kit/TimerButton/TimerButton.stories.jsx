import { TimerButton } from './index.jsx';

const noop = () => {};
export const States = () => (
  <div style={{ display: 'grid', gap: 12 }}>
    <TimerButton state="idle" onStart={noop} />
    <TimerButton state="running" elapsed="1:02:05" onPause={noop} onStop={noop} />
    <TimerButton state="paused" elapsed="0:12:40" onResume={noop} onStop={noop} />
    <TimerButton state="running" elapsed="0:00:09" notSynced onPause={noop} onStop={noop} />
  </div>
);
