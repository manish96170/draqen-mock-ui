import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../../mock-api/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { LogTimeDialog } from './LogTimeDialog.jsx';

const dur = (r) => { const s = r.seconds ?? r.minutes * 60; return s < 60 ? `${s} s` : `${Math.floor(s / 3600) ? `${Math.floor(s / 3600)} h ` : ''}${Math.floor((s % 3600) / 60)} min`; };

/** Worklogs of an issue. "Log time" is the manual entry; a timer stop writes through the same `api.worklogs.create`. `focusId` opens that worklog for editing (link from My time). */
export function WorklogTab({ issueId, names, focusId }) {
  const { can } = useCapabilities();
  const [rows, setRows] = useState([]);
  const [dlg, setDlg] = useState(null);
  const load = useCallback(() => api.worklogs.forIssue(issueId).then((r) => setRows([...r])), [issueId]);
  const offline = useSelector((st) => st.settings.offline);
  useEffect(() => { load(); const h = setTimeout(load, 400); return () => clearTimeout(h); }, [load, offline]);
  useEffect(() => { if (focusId && rows.length) setDlg((d) => d || rows.find((w) => w.id === focusId) || null); }, [focusId, rows]);
  const canLog = can('worklog.create');
  const cols = [
    { id: 'memberId', header: 'Who', width: 150, render: (r) => names[r.memberId] },
    { id: 'seconds', header: 'Time', width: 90, render: dur },
    { id: 'at', header: 'Day', width: 110, render: (r) => r.startedOn || r.at.slice(0, 10) },
    { id: 'description', header: 'Description', width: 220, render: (r) => r.description || '' },
    { id: 'originSource', header: 'Source', width: 130, render: (r) => <>{r.originSource === 'timer' ? 'Timer' : 'Manual'}{r.pendingSync && <> <Chip>Not synced</Chip></>}</> },
    ...(canLog ? [{ id: 'edit', header: '', width: 80, render: (r) => <Button size="sm" variant="ghost" aria-label={`Edit worklog of ${dur(r)} on ${r.startedOn || r.at.slice(0, 10)}`} onClick={() => setDlg(r)}>Edit</Button> }] : []),
  ];
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      {canLog && <div><Button size="sm" icon="plus" onClick={() => setDlg({})}>Log time</Button></div>}
      {rows.length ? <div style={{ height: 240 }}><DataTable label="Worklog" rows={rows} columns={cols} /></div> : <EmptyState icon="clock" title="No time logged" description="Log time by hand, or start a timer from the issue header." />}
      {dlg && <LogTimeDialog issueId={issueId} worklog={dlg.id ? dlg : null} onClose={() => setDlg(null)} onSaved={load} />}
    </div>
  );
}
