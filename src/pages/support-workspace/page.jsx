import { useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { WorkspacePage } from '../../templates/index.js';
import { ConversationThread } from '../../ui-kit/ConversationThread/index.jsx';
import { ReplyComposer } from '../../ui-kit/ReplyComposer/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { useSupport, useSupportTickets, supportActions, conversationOf } from '../../store/support.js';
import { personaById } from '../../personas/index.js';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useCommands } from '../../shell/commands.jsx';
import { useT } from '../../i18n/index.jsx';
import { QueuePane } from './QueuePane.jsx';
import { TicketHeader } from './TicketHeader.jsx';
import { CustomerContext } from './CustomerContext.jsx';
import { MergeDialog } from './MergeDialog.jsx';
import { useCollision } from './useCollision.js';
import { useReply } from './useReply.js';
import { sendOptions, composerLabels } from './labels.js';

export default function SupportWorkspacePage({ params }) {
  const t = useT();
  const nav = useNavigate();
  const { can } = useCapabilities();
  const me = personaById(useSelector((s) => s.settings.persona));
  const members = useSelector((s) => s.members.entities);
  const customers = useSelector((s) => s.customers.entities);
  const { canned, macros, msgs } = useSupport();
  const all = useSupportTickets();
  const tk = all.find((x) => x.id === params.id);
  const [merge, setMerge] = useState(false);
  const composer = useRef(null);
  const self = useMemo(() => ({ id: me.memberId, name: members[me.memberId]?.name }), [me.memberId, members]);
  const col = useCollision(tk?.id, self);
  const reply = useReply({ tk: tk || {}, self, memberId: me.memberId, col, t });
  useKeyScope('queue');
  const g = t('sup.cmd.group');
  useCommands([['toggleInternal', 'Mod+Shift+Space I'], ['translate', 'Mod+Shift+Space T'], ['canned', 'Mod+Shift+Space R'], ['macros', 'Mod+Shift+Space M'], ['attach', 'Mod+Shift+Space A'], ['sendStatus', 'Mod+Shift+Space S']].map(([a, shortcut]) => ({
    id: `composer-${a}`, label: `${t(`sup.ws.cmd.${a}`)}`, group: g, shortcut, perm: 'comment.create', run: () => composer.current?.run(a) })), [t]);
  useAction('queue.claim', () => tk && supportActions.claim(tk.id, me.memberId));
  if (!tk) return <EmptyState icon="inbox" title={t('sup.ws.notfound')} description={t('sup.ws.notfound.desc')} action={<Button onClick={() => nav('/support/queue')}>{t('nav.queue')}</Button>} />;
  const cust = customers[tk.customerId];
  const contact = cust.contacts.find((c) => c.id === tk.requesterId) || cust.contacts[0];
  const to = tk.lang || (t.lang === 'es' ? 'en' : 'es');
  return (
    <>
      <WorkspacePage labels={{ queue: t('nav.queue'), main: t('sup.ws.conversation'), side: t('sup.ws.context') }}
        queue={<QueuePane current={tk.id} all={all} me={me.memberId} customers={customers} onOpen={(id) => nav(`/support/ticket/${id}`)} t={t} />}
        header={<TicketHeader tk={tk} members={members} me={me} onMerge={() => setMerge(true)} t={t} />}
        banner={col.other && <Banner tone="warning" title={t('sup.ws.collision', { name: col.other.name })}
          action={col.held && <><Button size="sm" onClick={reply.sendAnyway}>{t('sup.ws.send_anyway')}</Button><Button size="sm" variant="ghost" onClick={col.release}>{t('common.cancel')}</Button></>}>{t(col.held ? 'sup.ws.collision.held' : 'sup.ws.collision.body')}</Banner>}
        main={<ConversationThread messages={conversationOf(tk, contact, members[tk.assigneeId], msgs[tk.id])} labels={{ internal: t('comment.internal'), visible: t('sup.ws.visible'), thread: t('sup.ws.conversation'), empty: t('sup.ws.nomsg') }} />}
        footer={<ReplyComposer key={tk.id} ref={composer} canned={canned} macros={macros} canInternal={can('comment.internal')} sendOptions={sendOptions(t)} labels={composerLabels(t)}
          mergeContext={{ 'customer.name': contact.name, 'agent.first_name': (self.name || '').split(' ')[0], 'ticket.key': tk.key }} fromLine={t('sup.ws.from_line', { name: 'Acme Support', mail: 'support@acme.test' })}
          translate={(x) => `[${to}] ${x}`} translateLang={to} onSend={reply.post} onMacro={reply.macro} />}
        side={<CustomerContext customer={cust} tk={tk} all={all} t={t} />} />
      <MergeDialog open={merge} onClose={() => setMerge(false)} tk={tk} all={all} t={t} by={me.memberId} />
    </>
  );
}
