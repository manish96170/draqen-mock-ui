import { useState } from 'react';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { ACCESS_REQUESTS, ELEVATIONS, ROLE_COLS } from '../../data/seeds/access.js';
import { usePersistentState } from '../../store/usePersistentState.js';

const TONE = { pending: 'warning', denied: 'danger', approved: 'success', active: 'success' };
const EXPIRY = [{ id: '1d', label: 'Expires in 1 day' }, { id: '7d', label: 'Expires in 7 days' }, { id: 'never', label: 'No expiry' }];

/** Inbox-style list used for access requests and temporary elevations (kind switches the columns and verbs). */
export function Requests({ kind }) {
  const toast = useToast();
  const [rows, setRows] = usePersistentState('admin-access-tools.rows', kind === 'elevation' ? ELEVATIONS : ACCESS_REQUESTS);
  const [role, setRole] = useState('Developer');
  const [exp, setExp] = useState('7d');
  const decide = (r, status) => { setRows((l) => l.map((x) => (x.id === r.id ? { ...x, status } : x))); toast.push({ title: `${r.who}: ${status}` }); };
  const cols = [
    { id: 'who', header: 'Who', width: 160 },
    kind === 'elevation' ? { id: 'role', header: 'Elevated role', width: 140 } : { id: 'target', header: 'Requested access', width: 220 },
    { id: 'reason', header: 'Reason', width: 320 },
    { id: kind === 'elevation' ? 'until' : 'requested', header: kind === 'elevation' ? 'Until' : 'Requested', width: 110 },
    { id: 'status', header: 'Status', width: 100, render: (r) => <Chip tone={TONE[r.status]}>{r.status}</Chip> },
    { id: 'act', header: '', width: 200, render: (r) => r.status === 'pending' && <Stack gap="2"><Button size="sm" variant="primary" onClick={() => decide(r, 'approved')}>Approve</Button><Button size="sm" onClick={() => decide(r, 'denied')}>Deny</Button></Stack> },
  ];
  return (
    <SectionCard title={kind === 'elevation' ? 'Temporary elevation' : 'Access requests'}
      description={kind === 'elevation' ? 'Time-boxed role grants. Maximum 24 h by policy; reason required; auto-reverts.' : 'Users who hit a forbidden page. Approve with a role and optional expiry.'}
      actions={<Stack><Select aria-label="Approve with role" value={role} onChange={setRole} options={ROLE_COLS.filter((r) => r.type === 'internal').map((r) => ({ id: r.label, label: r.label }))} /><Select aria-label="Expiry" value={exp} onChange={setExp} options={EXPIRY} /></Stack>}>
      <Stack dir="col" align="stretch" height="260px"><DataTable label="Requests" rows={rows} rowHeight={44} columns={cols} /></Stack>
    </SectionCard>
  );
}
