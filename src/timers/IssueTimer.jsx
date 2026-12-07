import { useCommands } from '../shell/commands.jsx';
import { TimerButton } from '../ui-kit/TimerButton/index.jsx';
import { useTimerCtx } from './TimersHost.jsx';
import { useTick } from './useTick.js';
import { clock, elapsedSeconds } from './engine.js';

/** Start, pause and stop of one issue's timer, for the detail header and the peek. Absent when the user cannot use timers. */
export function IssueTimer({ issue }) {
  const c = useTimerCtx();
  const t = c?.active.find((x) => x.issueId === issue.id);
  const now = useTick(!!t && t.state === 'running');
  useCommands(c && !t ? [{ id: 'timer-start', label: `Start timer on ${issue.key}`, group: 'Actions', keywords: 'timer time tracking worklog', run: () => c.start(issue) }] : [], [c, t, issue]);
  if (!c) return null;
  return (
    <TimerButton state={t ? t.state : 'idle'} elapsed={t ? clock(elapsedSeconds(t, now)) : undefined} notSynced={t && !t.synced}
      onStart={() => c.start(issue)} onPause={() => c.pause(t)} onResume={() => c.resume(t)} onStop={() => c.openStop(t)} />
  );
}
