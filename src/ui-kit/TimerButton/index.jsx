import { Button } from '../Button/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * Start, pause and stop controls of one issue's timer (F05b section 7). Store-free: the parent ticks `elapsed` (a formatted string) from a monotonic clock.
 * The elapsed text is a `role="timer"` (not a live region), so it never chatters; state changes are announced by the parent.
 * @param {{state:'idle'|'running'|'paused', elapsed?:string, notSynced?:boolean, onStart:()=>void, onPause:()=>void, onResume:()=>void, onStop:()=>void, size?:'sm'|'md', labels?:Record<string,string>}} props
 */
export function TimerButton({ state = 'idle', elapsed = '0:00:00', notSynced, onStart, onPause, onResume, onStop, size = 'sm', labels = {} }) {
  const L = { start: 'Start timer', pause: 'Pause timer', resume: 'Resume timer', stop: 'Stop timer', paused: 'paused', notSynced: 'Not synced', ...labels };
  if (state === 'idle') return <Button size={size} icon="clock" onClick={onStart}>{L.start}</Button>;
  return (
    <span className={cx('dq-timerbtn', `is-${state}`)} role="group" aria-label="Timer">
      <span role="timer" aria-live="off" className="dq-timerbtn__time dq-tabular" aria-label={`${state === 'paused' ? `${L.paused} ` : ''}${elapsed}`}>{elapsed}</span>
      {state === 'paused' && <Chip tone="warning">{L.paused}</Chip>}
      {notSynced && <Chip>{L.notSynced}</Chip>}
      {state === 'running' ? <Button size={size} onClick={onPause}>{L.pause}</Button> : <Button size={size} onClick={onResume}>{L.resume}</Button>}
      <Button size={size} variant="primary" onClick={onStop}>{L.stop}</Button>
    </span>
  );
}
