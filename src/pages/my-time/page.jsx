import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { api } from '../../mock-api/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';
import { INIT, KEY, now } from '../../timers/clock.js';
import { history, elapsedSeconds, clock, human } from '../../timers/engine.js';
import { useTick } from '../../timers/useTick.js';

const STATE = { running: 'Running', paused: 'Paused', stopped: 'Logged', discarded: 'Discarded' };

/** Timer history, last 30 days (F05b section 7). A stopped timer links to its worklog on the issue, where it can be edited. */
export default function MyTimePage() {
  const [st] = usePersistentState(KEY, INIT);
  const tick = useTick(st.items.some((t) => t.state === 'running'));
  const [logs, setLogs] = useState({});
  const stamp = useSelector((s) => s.settings.offline);
  useEffect(() => { api.worklogs.mine().then((r) => setLogs(Object.fromEntries(r.map((w) => [w.id, w])))).catch(() => {}); }, [st.items, stamp]);
  const rows = history(st.items, now());
  const secs = (t) => (t.state === 'stopped' ? logs[t.worklogId]?.seconds ?? elapsedSeconds(t, t.endedAt) : elapsedSeconds(t, t.endedAt ?? tick));
  const columns = [
    { id: 'day', header: 'Day', render: (t) => t.startedOn }, { id: 'issue', header: 'Issue', render: (t) => <a href={`#/issue/${t.issueKey}`}>{t.issueKey}</a> },
    { id: 'title', header: 'Title', render: (t) => t.title },
    { id: 'time', header: 'Time', render: (t) => (t.state === 'discarded' ? '' : t.state === 'stopped' ? human(secs(t)) : <span role="timer" aria-live="off" className="dq-tabular">{clock(secs(t))}</span>) },
    { id: 'state', header: 'State', render: (t) => <>{STATE[t.state]}{!t.synced && t.state !== 'discarded' && <> <Chip>Not synced</Chip></>}{logs[t.worklogId]?.pendingSync && <> <Chip>Not synced</Chip></>}</> },
    { id: 'edit', header: '', align: 'end', render: (t) => (t.state === 'stopped' && t.worklogId ? <a href={`#/issue/${t.issueKey}?tab=work&worklog=${t.worklogId}`} aria-label={`Edit worklog of ${t.issueKey}`}>Edit worklog</a> : null) },
  ];
  return (
    <ListPage title="My time" subtitle={<span className="dq-tabular">{rows.length}</span>}>
      {rows.length ? <SimpleTable label="Timer history" columns={columns} rows={rows} /> : <EmptyState icon="clock" title="No timers in the last 30 days" description="Start a timer from an issue header or peek." />}
    </ListPage>
  );
}
