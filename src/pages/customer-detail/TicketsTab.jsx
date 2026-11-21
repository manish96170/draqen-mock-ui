import { useSelector } from 'react-redux';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { SlaCountdown } from '../../ui-kit/SlaCountdown/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useSupportTickets } from '../../store/support.js';

const TONE = { new: 'accent', open: 'neutral', pending: 'warning', resolved: 'success' };

export function TicketsTab({ c, t }) {
  const rows = useSupportTickets().filter((x) => x.customerId === c.id);
  return (
    <SectionCard title={t('sup.customers.tab.tickets')}>
      <SimpleTable label={t('sup.customers.tab.tickets')} rows={rows} empty={t('sup.customers.notickets')} columns={[
        { id: 'key', header: 'ID', render: (x) => <a href={`#/support/ticket/${x.id}`}>{x.key}</a> },
        { id: 'subject', header: t('sup.queue.subject'), render: (x) => x.subject },
        { id: 'status', header: t('issue.status'), render: (x) => <Chip tone={TONE[x.status]}>{t(`sup.status.${x.status}`)}</Chip> },
        { id: 'priority', header: t('issue.priority'), render: (x) => <PriorityIcon level={x.priority} /> },
        { id: 'sla', header: t('sup.queue.sla'), render: (x) => <SlaCountdown minutes={x.resolution} paused={x.paused} /> }]} />
    </SectionCard>
  );
}

export function RequestsTab({ rows, t }) {
  const issues = useSelector((s) => s.issues.entities);
  return (
    <SectionCard title={t('sup.customers.tab.requests')} actions={<Button size="sm" onClick={() => { location.hash = '#/customers/requests'; }}>{t('sup.requests.title')}</Button>}>
      <SimpleTable label={t('sup.customers.tab.requests')} rows={rows} empty={t('sup.requests.none')} columns={[
        { id: 'body', header: t('sup.requests.body'), render: (r) => r.body },
        { id: 'source', header: t('sup.requests.source'), render: (r) => <Chip>{r.source}</Chip> },
        { id: 'issue', header: t.term('issue'), render: (r) => (issues[r.issueId] ? <Stack gap="2"><a href={`#/issue/${issues[r.issueId].key}`}>{issues[r.issueId].key}</a></Stack> : '—') }]} />
    </SectionCard>
  );
}
