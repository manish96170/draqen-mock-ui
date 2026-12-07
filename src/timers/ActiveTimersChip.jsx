import { Popover } from '../ui-kit/Popover/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { Chip } from '../ui-kit/Chip/index.jsx';
import { useTimerCtx } from './TimersHost.jsx';
import { useTick } from './useTick.js';
import { clock, elapsedSeconds } from './engine.js';

function Row({ t, c, now }) {
  return (
    <li style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '4px 0' }}>
      <a href={`#/issue/${t.issueKey}`} style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><b>{t.issueKey}</b> {t.title}</a>
      <span role="timer" aria-live="off" className="dq-tabular" aria-label={`${t.issueKey} ${t.state === 'paused' ? 'paused ' : ''}${clock(elapsedSeconds(t, now))}`}>{clock(elapsedSeconds(t, now))}</span>
      {!t.synced && <Chip>Not synced</Chip>}
      {t.state === 'running' ? <Button size="sm" onClick={() => c.pause(t)}>Pause {t.issueKey}</Button> : <Button size="sm" onClick={() => c.resume(t)}>Resume {t.issueKey}</Button>}
      <Button size="sm" variant="primary" onClick={() => c.openStop(t)}>Stop {t.issueKey}</Button>
    </li>
  );
}

/** Top bar chip with the running timers (F05b section 7): list with elapsed time, jump to the issue, Stop all, link to My time. Hidden with no active timer. */
export function ActiveTimersChip() {
  const c = useTimerCtx();
  const list = c?.active || [];
  const now = useTick(list.length > 0);
  if (!c || !list.length) return null;
  const first = list[0];
  const text = list.length === 1 ? clock(elapsedSeconds(first, now)) : `${list.length} timers`;
  return (
    <Popover label="Active timers" placement="bottom-end" trigger={<Button size="sm" icon="clock" aria-label={`Active timers: ${list.length}`}><span className="dq-tabular">{text}</span>{list.some((t) => !t.synced) && ' · not synced'}</Button>}>
      <div style={{ padding: 8, minWidth: 360, display: 'grid', gap: 8 }}>
        <ul aria-label="Running timers" style={{ listStyle: 'none', margin: 0, padding: 0 }}>{list.map((t) => <Row key={t.id} t={t} c={c} now={now} />)}</ul>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <a href="#/my-time">My time</a>
          <Button size="sm" onClick={c.stopAll}>Stop all</Button>
        </div>
      </div>
    </Popover>
  );
}
