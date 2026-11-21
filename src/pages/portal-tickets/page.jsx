import { useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { usePortalTickets } from '../../store/customers360.js';
import { personaById } from '../../personas/index.js';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';

const TONE = { new: 'accent', open: 'accent', pending: 'warning', resolved: 'success' };
const ICON = { new: 'dot', open: 'clock', pending: 'warning', resolved: 'check' };

export default function PortalTicketsPage() {
  const t = useT();
  const nav = useNavigate();
  const p = personaById(useSelector((s) => s.settings.persona));
  const { org: orgWide, tickets: all } = usePortalTickets(p);
  const [tab, setTab] = useState('open');
  const rows = all.filter((x) => (tab === 'open') === (x.status !== 'resolved'));
  const cols = [
    { id: 'key', header: 'ID', width: 100, render: (x) => x.key },
    { id: 'subject', header: t('sup.queue.subject'), width: 360, render: (x) => <a href={`#/portal/ticket/${x.id}`}>{x.subject}</a> },
    { id: 'status', header: t('issue.status'), width: 150, render: (x) => <Chip tone={TONE[x.status]} icon={ICON[x.status]}>{t(`sup.portal.status.${x.status}`)}</Chip> },
    ...(orgWide ? [{ id: 'by', header: t('sup.portal.requester'), width: 150, render: (x) => (x.requesterId.endsWith('a') ? 'Admin' : 'User') }] : []),
    { id: 'created', header: t('sup.portal.created'), width: 130, render: (x) => new Date(x.createdAt).toLocaleDateString(t.lang) },
  ];
  return (
    <ListPage title={t('nav.my_tickets')} subtitle={orgWide ? t('sup.portal.org') : t('sup.portal.own')}
      actions={<><Button onClick={() => nav('/portal/kb')} icon="book">{t('nav.kb')}</Button><Button variant="primary" icon="plus" onClick={() => nav('/portal/new')}>{t('nav.new_ticket')}</Button></>}
      toolbar={<Tabs label={t('sup.views')} value={tab} onChange={setTab} tabs={[{ id: 'open', label: t('sup.portal.open'), count: all.filter((x) => x.status !== 'resolved').length }, { id: 'closed', label: t('sup.portal.closed'), count: all.filter((x) => x.status === 'resolved').length }]} />}
      banner={orgWide ? <Banner tone="info">{t('sup.portal.orgbanner')}</Banner> : null}>
      <DataTable label={t('nav.my_tickets')} rows={rows} columns={cols} rowHeight={44} onRowOpen={(x) => nav(`/portal/ticket/${x.id}`)}
        empty={<EmptyState icon="inbox" title={t('sup.portal.none')} description={t('sup.portal.none.desc')} action={<Button variant="primary" onClick={() => nav('/portal/new')}>{t('nav.new_ticket')}</Button>} />} />
    </ListPage>
  );
}
