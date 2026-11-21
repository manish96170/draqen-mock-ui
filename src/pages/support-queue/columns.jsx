import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { SlaCountdown } from '../../ui-kit/SlaCountdown/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';

const TONE = { new: 'accent', open: 'neutral', pending: 'warning', resolved: 'success' };
const CH = { email: 'send', portal: 'user', chat: 'bolt' };
const ago = (iso, lang) => new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(-Math.max(1, Math.round((Date.UTC(2026, 10, 16, 9) - new Date(iso)) / 3600000)), 'hour');

export function queueColumns(t, { members, customers, claim }) {
  return [
    { id: 'key', header: 'ID', width: 90, render: (x) => x.key },
    { id: 'subject', header: t('sup.queue.subject'), width: 250, render: (x) => <Stack gap="3"><PriorityIcon level={x.priority} /><span>{x.subject}</span></Stack> },
    { id: 'customer', header: t.term('customer'), width: 120, render: (x) => customers[x.customerId]?.name },
    { id: 'status', header: t('issue.status'), width: 110, render: (x) => <Chip tone={TONE[x.status]}>{t(`sup.status.${x.status}`)}</Chip> },
    { id: 'fr', header: t('sup.queue.fr'), width: 130, render: (x) => <SlaCountdown minutes={x.firstResponse} paused={x.paused && x.firstResponse != null} labels={{ left: t('sup.sla.left'), breached: t('sup.sla.breached'), paused: t('sup.sla.paused') }} /> },
    { id: 'res', header: t('sup.queue.res'), width: 150, render: (x) => <SlaCountdown minutes={x.resolution} paused={x.paused} labels={{ left: t('sup.sla.left'), breached: t('sup.sla.breached'), paused: t('sup.sla.paused') }} /> },
    { id: 'assignee', header: t('issue.assignee'), width: 150, render: (x) => (x.assigneeId ? <Stack gap="3"><Avatar id={x.assigneeId} name={members[x.assigneeId]?.name} />{members[x.assigneeId]?.name}</Stack> : <Button size="sm" onClick={(e) => { e.stopPropagation(); claim(x); }} >{t('sup.queue.claim')}</Button>) },
    { id: 'reply', header: t('sup.queue.lastreply'), width: 120, render: (x) => ago(x.lastReplyAt, t.lang) },
    { id: 'channel', header: t('sup.queue.channel'), width: 100, render: (x) => <Stack gap="2"><Icon name={CH[x.channel] || 'dot'} size={14} />{x.channel}</Stack> },
  ];
}
