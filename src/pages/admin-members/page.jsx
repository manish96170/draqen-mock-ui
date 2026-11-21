import { useMemo, useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { useMembers } from './useMembers.js';
import { memberColumns } from './columns.jsx';
import { InviteDialog } from './InviteDialog.jsx';
import { RoleDialog } from './RoleDialog.jsx';
import { Assignments } from './Assignments.jsx';

export const settings = { group: 'access', label: 'Members', order: 10, perm: 'admin.access' };
const ANY = (label) => ({ id: '', label });

export default function AdminMembersPage() {
  const t = useT();
  const toast = useToast();
  const nav = useNavigate();
  const { rows, teams, patch, remove, invite } = useMembers();
  const [f, setF] = useState({ q: '', type: '', status: '', team: '', role: '' });
  const [sort, setSort] = useState({ id: 'name', dir: 'asc' });
  const [dlg, setDlg] = useState({});
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));
  const shown = useMemo(() => rows.filter((m) => (!f.q || `${m.name} ${m.email}`.toLowerCase().includes(f.q.toLowerCase())) && (!f.type || m.type === f.type)
    && (!f.status || m.status === f.status) && (!f.role || m.role === f.role) && (!f.team || m.teamIds?.includes(f.team)))
    .sort((a, b) => (String(a[sort.id]) > String(b[sort.id]) ? 1 : -1) * (sort.dir === 'asc' ? 1 : -1)), [rows, f, sort]);
  const say = (title, extra) => toast.push({ title, ...extra });
  const act = {
    role: (m) => setDlg({ role: m }), assign: (m) => setDlg({ assign: m }), why: (m) => nav(`/admin/access-tools?tab=explain&user=${m.id}`),
    resend: (m) => say(`Invitation resent to ${m.email}`),
    suspend: (m) => { const was = m.status; patch(m.id, { status: was === 'suspended' ? 'active' : 'suspended' }); say(`${m.name} ${was === 'suspended' ? 'reactivated' : 'suspended'}`, { undo: () => patch(m.id, { status: was }) }); },
    remove: (m) => { remove(m.id); say(`${m.name} removed`); },
  };
  const opts = (k, label) => [ANY(label), ...[...new Set(rows.map((m) => m[k]))].map((v) => ({ id: v, label: v }))];
  return (
    <ListPage title={t('admin.members.title')} subtitle={`${shown.length} of ${rows.length}`}
      actions={<><Button icon="paperclip" onClick={() => setDlg({ invite: true })}>Bulk CSV</Button><Button variant="primary" icon="plus" onClick={() => setDlg({ invite: true })}>Invite members</Button></>}
      toolbar={<Stack wrap>
        <Input type="search" placeholder="Search name or email" aria-label="Search members" value={f.q} onChange={(e) => set('q')(e.target.value)} />
        <Select aria-label="Type" value={f.type} onChange={set('type')} options={opts('type', 'Any type')} />
        <Select aria-label="Status" value={f.status} onChange={set('status')} options={opts('status', 'Any status')} />
        <Select aria-label="Role" value={f.role} onChange={set('role')} options={opts('role', 'Any role')} />
        <Select aria-label="Team" value={f.team} onChange={set('team')} options={[ANY('Any team'), ...teams.map((x) => ({ id: x.id, label: x.name }))]} />
      </Stack>}>
      <Stack dir="col" align="stretch" height="min(560px, 62vh)">
        <DataTable label="Members" rows={shown} sort={sort} onSort={setSort} rowHeight={40} columns={memberColumns(act)} empty={<EmptyState icon="users" title="No members match" />} />
      </Stack>
      <InviteDialog open={!!dlg.invite} onClose={() => setDlg({})} teams={teams} onInvite={(l) => { invite(l); say(`${l.length} invitation(s) sent`); }} />
      <RoleDialog key={dlg.role?.id} member={dlg.role} onClose={() => setDlg({})} onSave={(id, r) => { patch(id, { role: r }); say('Role updated'); }} />
      <Assignments member={dlg.assign} onClose={() => setDlg({})} />
    </ListPage>
  );
}
