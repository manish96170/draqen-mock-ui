import { useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useSupportTickets, supportActions, VIEWS, inView } from '../../store/support.js';
import { personaById } from '../../personas/index.js';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useCommands } from '../../shell/commands.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { queueColumns } from './columns.jsx';

export default function SupportQueuePage() {
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const me = personaById(useSelector((s) => s.settings.persona));
  const members = useSelector((s) => s.members.entities);
  const customers = useSelector((s) => s.customers.entities);
  const all = useSupportTickets();
  const [view, setView] = useState('unassigned');
  const [q, setQ] = useState('');
  const active = useRef(null);
  useKeyScope('queue');
  const rows = useMemo(() => all.filter((x) => inView(x, view, me.memberId) && `${x.subject} ${x.key}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.resolution ?? 9e9) - (b.resolution ?? 9e9)), [all, view, q, me.memberId]);
  const claim = (tk) => {
    if (!tk || tk.assigneeId === me.memberId) return;
    const prev = tk.assigneeId;
    supportActions.claim(tk.id, me.memberId);
    toast.push({ title: t('sup.queue.claimed', { key: tk.key }), undo: () => supportActions.claim(tk.id, prev) });
  };
  useAction('queue.claim', () => claim(active.current || rows[0]));
  const claimNext = () => { const n = all.filter((x) => inView(x, 'unassigned')).sort((a, b) => (a.resolution ?? 9e9) - (b.resolution ?? 9e9))[0]; if (n) { claim(n); nav(`/support/ticket/${n.id}`); } };
  useAction('queue.claimNext', claimNext);
  useCommands([{ id: 'queue-claim-next', label: t('sup.cmd.claim_next'), group: t('sup.cmd.group'), shortcut: 'N', perm: 'support.queue', run: claimNext }], [all, me.memberId]);
  return (
    <ListPage title={t('nav.queue')} subtitle={t('sup.queue.count', { count: rows.length })}
      actions={<><Button icon="bolt" kbd="N" variant="primary" onClick={claimNext}>{t('sup.queue.next')}</Button><Button icon="chart" onClick={() => nav('/support/csat')}>CSAT</Button></>}
      toolbar={<Stack gap="4" grow><Tabs label={t('sup.views')} value={view} onChange={setView} tabs={VIEWS.map((v) => ({ id: v, label: t(`sup.queue.view.${v}`), count: all.filter((x) => inView(x, v, me.memberId)).length }))} />
        <Stack grow justify="end"><Input aria-label={t('common.search')} placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></Stack></Stack>}>
      <DataTable label={t('nav.queue')} rows={rows} rowHeight={40} onActiveChange={(r) => { active.current = r; }} onRowOpen={(r) => nav(`/support/ticket/${r.id}`)}
        columns={queueColumns(t, { members, customers, claim })} empty={<EmptyState icon="inbox" title={t('sup.queue.empty')} description={t('sup.queue.empty.desc')} />} />
    </ListPage>
  );
}
