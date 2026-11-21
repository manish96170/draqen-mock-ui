import { useState } from 'react';
import { useSelector } from 'react-redux';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { ConversationThread } from '../../ui-kit/ConversationThread/index.jsx';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Rating } from '../../ui-kit/Rating/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useSupport, supportActions, conversationOf } from '../../store/support.js';
import { usePortalTickets } from '../../store/customers360.js';
import { personaById } from '../../personas/index.js';
import { useT } from '../../i18n/index.jsx';

export default function PortalTicketPage({ params }) {
  const t = useT();
  const p = personaById(useSelector((s) => s.settings.persona));
  const members = useSelector((s) => s.members.entities);
  const { customer, all, visible } = usePortalTickets(p);
  const tk = all.find((x) => x.id === params.id);
  const { msgs } = useSupport();
  const [text, setText] = useState('');
  const [stars, setStars] = useState(0);
  if (!visible(tk)) return <EmptyState icon="lock" title={t('sup.portal.denied')} description={t('sup.portal.denied.desc')} />;
  const me = customer.contacts.find((c) => c.id === p.contactId);
  const agent = customer.settings.assignee === 'name' ? members[tk.assigneeId]?.name : customer.settings.assignee === 'team' ? 'Acme Support' : null;
  const send = () => { supportActions.addMessage(tk.id, { kind: 'customer', author: me, body: `<p>${text}</p>`, channel: 'portal' }); if (tk.status === 'resolved') supportActions.patchTicket(tk.id, { status: 'open' }); setText(''); };
  const contact = customer.contacts.find((c) => c.id === tk.requesterId) || me;
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: t('nav.my_tickets'), href: '#/portal/tickets' }, { label: tk.key }]} />} title={tk.subject}
      meta={<Chip tone={tk.status === 'resolved' ? 'success' : 'accent'} icon={tk.status === 'resolved' ? 'check' : 'clock'}>{t(`sup.portal.status.${tk.status}`)}</Chip>}
      actions={tk.status === 'resolved' && <Button icon="undo" onClick={() => supportActions.patchTicket(tk.id, { status: 'open' })}>{t('sup.portal.reopen')}</Button>}
      sidebar={<><PropertyRow label={t('issue.status')}>{t(`sup.portal.status.${tk.status}`)}</PropertyRow><PropertyRow label={t('sup.portal.created')}>{new Date(tk.createdAt).toLocaleDateString(t.lang)}</PropertyRow>
        <PropertyRow label={t('sup.portal.requester')}>{contact.name}</PropertyRow>{agent && <PropertyRow label={t('sup.portal.agent')}>{agent}</PropertyRow>}</>}>
      <Stack dir="col" gap="6" align="stretch">
        <ConversationThread hideInternal hideVisible messages={conversationOf(tk, contact, members[tk.assigneeId], msgs[tk.id])} />
        {tk.status === 'resolved' && <Banner tone="success" title={t('sup.portal.csat')} action={<Rating value={stars} onChange={setStars} label={t('sup.portal.csat')} />}>{stars ? t('sup.portal.thanks') : t('sup.portal.csat.desc')}</Banner>}
        <Textarea aria-label={t('sup.portal.reply')} placeholder={t('sup.portal.reply')} rows={4} value={text} onChange={(e) => setText(e.target.value)} />
        <Stack justify="end"><Button variant="primary" disabled={!text.trim()} onClick={send}>{tk.status === 'resolved' ? t('sup.portal.reply_reopen') : t('sup.ws.send')}</Button></Stack>
      </Stack>
    </DetailPage>
  );
}
