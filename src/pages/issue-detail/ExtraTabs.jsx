import { useEffect, useState } from 'react';
import { api } from '../../mock-api/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';

const size = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);

export function AttachmentsTab({ issueId }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.attachments.forIssue(issueId).then(setRows); }, [issueId]);
  if (!rows.length) return <EmptyState icon="paperclip" title="No attachments" description="Metadata only in this mock." />;
  return <div style={{ height: 200 }}><DataTable label="Attachments" rows={rows} columns={[{ id: 'name', header: 'Name', width: 260 }, { id: 'size', header: 'Size', width: 120, render: (r) => size(r.size) }, { id: 'mime', header: 'Type', width: 200 }]} /></div>;
}

export function WorklogTab({ issueId, names }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.worklogs.forIssue(issueId).then(setRows); }, [issueId]);
  if (!rows.length) return <EmptyState icon="clock" title="No time logged" description="Log time with Mod+Alt+T (coming)." />;
  return <div style={{ height: 220 }}><DataTable label="Worklog" rows={rows} columns={[{ id: 'memberId', header: 'Who', width: 200, render: (r) => names[r.memberId] }, { id: 'minutes', header: 'Minutes', width: 100 }, { id: 'at', header: 'When', width: 200, render: (r) => r.at.slice(0, 10) }]} /></div>;
}
