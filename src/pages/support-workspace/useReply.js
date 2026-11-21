import { useToast } from '../../ui-kit/Toast/index.jsx';
import { supportActions } from '../../store/support.js';

/** Post / macro / send-anyway actions for one ticket. Collision holds external replies until confirmed. */
export function useReply({ tk, self, memberId, col, t }) {
  const toast = useToast();
  const send = ({ body, internal, status }) => {
    supportActions.addMessage(tk.id, { kind: internal ? 'internal' : 'agent', author: self, body: `<p>${body.replace(/\n/g, '<br/>')}</p>` });
    if (!tk.assigneeId) supportActions.claim(tk.id, memberId);
    if (status) { supportActions.patchTicket(tk.id, { status }); toast.push({ title: t('sup.ws.sent_status', { status: t(`sup.status.${status}`) }), kind: 'success' }); }
  };
  return {
    post: (m) => (!m.internal && col.other ? col.hold(m) : send(m)),
    sendAnyway: () => { send(col.held); col.release(); },
    macro: (m) => {
      const prev = { status: tk.status, assigneeId: tk.assigneeId };
      supportActions.runMacro(tk.id, m, self);
      toast.push({ title: t('sup.ws.macro_ran', { name: m.name }), undo: () => supportActions.patchTicket(tk.id, prev) });
    },
  };
}
