import { Dialog } from '../ui-kit/Dialog/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { clock, human, elapsedSeconds, recoveryChoices } from './engine.js';

const at = (ms) => new Date(ms).toISOString().slice(11, 16);

/** Idle prompt (F05b rule 4): Keep, Discard idle time and continue, Discard idle time and stop. Focus is trapped and only an option closes it. */
export function IdlePrompt({ since, returnedAt, count, onKeep, onContinue, onStop }) {
  return (
    <Dialog open dismissible={false} onClose={() => {}} title="You were away" size="sm"
      description={`No activity since ${at(since)} UTC, ${human(Math.round((returnedAt - since) / 1000))} ago. ${count} timer${count > 1 ? 's are' : ' is'} still running.`}
      footer={<><Button onClick={onKeep}>Keep idle time</Button><Button onClick={onContinue}>Discard idle time and continue</Button><Button variant="primary" onClick={onStop}>Discard idle time and stop</Button></>}>
      <p style={{ margin: 0 }}>Keep counts the whole time. Discarding removes the idle time from {count > 1 ? 'every running timer' : 'the timer'}; stopping ends it when you went idle.</p>
    </Dialog>
  );
}

/** Recovery prompt for a timer whose heartbeat is older than the stale limit: stop at last seen, stop now (only under 12 hours), or discard. */
export function RecoveryPrompt({ timer, now, onStopAtLastSeen, onStopNow, onDiscard }) {
  const c = recoveryChoices(timer, now);
  const seen = timer.lastHeartbeatAt;
  return (
    <Dialog open dismissible={false} onClose={() => {}} title={`Timer on ${timer.issueKey} was not running here`} size="sm"
      description={`Last seen ${at(seen)} UTC, ${human(Math.round((now - seen) / 1000))} ago. The timer was not updated since.`}
      footer={<><Button onClick={onDiscard}>Discard</Button>{c.stopNow && <Button onClick={onStopNow}>Stop now ({clock(elapsedSeconds(timer, now))})</Button>}<Button variant="primary" onClick={onStopAtLastSeen}>Stop at last seen ({clock(elapsedSeconds(timer, seen))})</Button></>}>
      <p style={{ margin: 0 }}>{c.stopNow ? 'Choose where the time ends.' : 'The gap is 12 hours or more, so the timer can only stop at the last seen time or be discarded.'}</p>
    </Dialog>
  );
}

/** Stop all: one confirmation listing the worklog each timer will create (each under 60 s is listed with its length so nothing is hidden). */
export function StopAll({ timers, endAt, onClose, onConfirm }) {
  return (
    <Dialog open onClose={onClose} title={`Stop all timers (${timers.length})`} size="sm" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={onConfirm}>Log {timers.length} worklogs</Button></>}>
      <ul aria-label="Worklog previews" style={{ margin: 0, paddingInlineStart: 18 }}>{timers.map((t) => <li key={t.id}>{t.issueKey}: {human(Math.max(1, elapsedSeconds(t, endAt)))}</li>)}</ul>
    </Dialog>
  );
}
