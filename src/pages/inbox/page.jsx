import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { MenuList } from '../../ui-kit/Menu/index.jsx';
import { PeekPanel } from '../../ui-kit/PeekPanel/index.jsx';
import { SafeHtml } from '../../ui-kit/_core/SafeHtml.jsx';
import { IssueProperties } from '../../ui-kit/IssueProperties/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useRefs } from '../../store/useRefs.js';
import { useIssueActions } from '../../store/useIssueActions.js';
import { useHotkeys } from '../../store/useHotkeys.js';
import { personaById } from '../../personas/index.js';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { GatePromptDialog } from '../../ui-kit/GatePromptDialog/index.jsx';
import { useInbox } from './useInbox.js';
import { InboxToolbar } from './InboxToolbar.jsx';
import { InboxList } from './InboxList.jsx';
import { SNOOZES } from './model.js';

export default function InboxPage() {
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const inbox = useInbox();
  const customer = personaById(useSelector((s) => s.settings.persona)).kind !== 'staff';
  const issues = useSelector((s) => s.issues.entities);
  const { update, gate } = useIssueActions();
  const [active, setActive] = useState(0);
  const [snooze, setSnooze] = useState(false);
  const listRef = useRef(null);
  const row = inbox.rows[Math.min(active, inbox.rows.length - 1)];
  const cur = row?.n;
  const issue = cur && issues[cur.issueId];
  const refs = useRefs(issue?.teamId);
  const ids = () => (cur ? [cur.id] : []);
  const open = (n) => { inbox.setRead([n.id], true); if (n.prId) nav(`/review/${n.prId}`); };
  const del = () => { inbox.remove(ids()); toast.push({ title: 'Notification deleted' }); };

  useKeyScope('list');
  useAction('list.next', () => setActive((a) => Math.min(inbox.rows.length - 1, a + 1)));
  useAction('list.prev', () => setActive((a) => Math.max(0, a - 1)));
  useAction('list.open', () => (issue ? nav(`/issue/${issue.key}`) : cur?.prId && nav(`/review/${cur.prId}`)));
  useHotkeys({
    u: () => cur && inbox.setRead(ids(), !cur.read), h: () => cur && setSnooze(true), backspace: del, delete: del,
    'shift+backspace': () => { inbox.removeRead(); toast.push({ title: 'Read notifications deleted' }); },
    'shift+s': () => { if (issue) { inbox.unsubscribe(issue.id); toast.push({ title: `Unsubscribed from ${issue.key}` }); } },
    'alt+u': inbox.markAllRead,
  });
  const peek = issue && (
    <PeekPanel title={issue.key} onClose={() => setActive(-1)} onOpenFull={() => nav(`/issue/${issue.key}`)}>
      <div style={{ padding: 16, display: 'grid', gap: 16 }}>
        <h2 style={{ fontSize: 'var(--dq-f18)', fontWeight: 600 }}>{issue.title}</h2>
        <SafeHtml html={issue.description} />
        <IssueProperties issue={issue} statuses={refs.statuses} members={refs.members} labels={refs.labels} projects={refs.projects} cycles={refs.cycles} onChange={(p) => update(issue.id, p)} />
      </div>
    </PeekPanel>
  );
  return (
    <ListPage title={t('nav.inbox')} subtitle={`${inbox.counts.unread} unread`} toolbar={<InboxToolbar inbox={inbox} customer={customer} />} peek={peek}>
      <InboxList inbox={inbox} active={active} setActive={setActive} onOpen={open} listRef={listRef} />
      <Dialog open={snooze} onClose={() => setSnooze(false)} title="Snooze until…" size="sm">
        <MenuList label="Snooze" onClose={() => setSnooze(false)} items={SNOOZES.map((s) => ({ id: s.id, label: s.label, icon: 'clock', onSelect: () => inbox.snooze(ids(), s.ms) }))} />
      </Dialog>
      <GatePromptDialog {...gate} />
    </ListPage>
  );
}
