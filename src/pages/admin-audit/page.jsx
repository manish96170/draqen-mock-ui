import { useMemo, useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Link } from '../../router/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { Sinks, Retention } from './Sinks.jsx';

export const settings = { group: 'Data', label: 'Audit log', order: 40, feature: 'audit', perm: 'admin.data' };
const CATS = [{ id: '', label: 'All categories' }, { id: 'config', label: 'Config changes' }, { id: 'security', label: 'Security events' }, { id: 'access', label: 'Sensitive access' }];

export default function AdminAuditPage() {
  const d = SEEDS.adminData;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [verify, setVerify] = useState(null);
  const rows = useMemo(() => d.auditEvents.filter((e) => (!cat || e.cat === cat) && `${e.actor} ${e.action} ${e.target} ${e.ip}`.toLowerCase().includes(q.toLowerCase())), [d, q, cat]);
  const columns = [{ id: 'at', header: 'When' }, { id: 'actor', header: 'Actor' }, { id: 'action', header: 'Action', render: (r) => <Chip>{r.action}</Chip> }, { id: 'target', header: 'Target' }, { id: 'ip', header: 'IP' },
    { id: 'trail', header: 'Trail', render: (r) => (r.entity ? <Link to={`/issue/${r.entity}`}>{r.entity}</Link> : '—') }];
  return (
    <ListPage title="Audit log" subtitle={`${rows.length} events`} actions={<Button icon="download">Export CSV</Button>}
      toolbar={<Stack gap="3" wrap><Input type="search" aria-label="Search audit log" placeholder="Search actor, action, target, IP" value={q} onChange={(e) => setQ(e.target.value)} /><Select aria-label="Category" value={cat} options={CATS} onChange={setCat} /></Stack>}
      banner={<Banner tone={verify ? 'success' : 'info'} title="Tamper evidence" action={<Button size="sm" onClick={() => setVerify(`Chain verified: ${d.auditChain.blocks} blocks, anchored ${d.auditChain.anchoredAt}`)}>Verify hash chain</Button>}>{verify || 'Events are hash-chained and anchored hourly.'}</Banner>}>
      <Stack dir="col" gap="5" align="stretch"><SimpleTable label="Audit events" columns={columns} rows={rows} empty="No matching events" /><Sinks sinks={d.auditSinks} /><Retention /></Stack>
    </ListPage>
  );
}
