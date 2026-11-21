import { useSelector } from 'react-redux';
import { VirtualList } from '../../ui-kit/VirtualList/index.jsx';
import { NotificationRow } from '../../ui-kit/NotificationRow/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { sel } from '../../store/selectors.js';
import { ago } from '../../store/timeAgo.js';
import { useReviews } from '../../store/useReviews.js';
import { typeOf } from './model.js';

/** Virtualised notification list; one row per issue when grouped. */
export function InboxList({ inbox, active, setActive, onOpen, listRef, onKeyDown }) {
  const issues = useSelector((s) => s.issues.entities);
  const members = useSelector(sel.members.selectEntities);
  const customers = useSelector(sel.customers.selectEntities);
  const rv = useReviews();
  const { rows } = inbox;
  if (!rows.length) return <EmptyState icon="inbox" title="You are all caught up" description="New mentions, assignments and replies will show up here." />;
  return (
    <VirtualList role="list" ref={listRef} label="Notifications" count={rows.length} rowHeight={52} activeIndex={active} onActiveChange={setActive} onKeyDown={onKeyDown}
      getRowKey={(i) => rows[i].n.id + rows[i].k}
      renderRow={(i, isActive) => {
        const r = rows[i]; const n = r.n; const is = issues[n.issueId]; const who = members[n.actorId];
        const cust = is?.customerId && customers[is.customerId];
        const ty = typeOf(n.type), pr = n.prId ? rv.byId[n.prId] : null, terms = pr ? rv.terms(pr.provider) : null;
        return (
          <NotificationRow id={n.id} actor={who?.name} actorId={who?.id} unread={r.k === 'n' ? (r.unread ?? !n.read) : !n.read} child={r.k === 'c'} active={isActive}
            summary={`${who?.name?.split(' ')[0] || 'Someone'} ${n.verb || ty.verb} ${pr ? `${terms.short} ${terms.prefix}${pr.number}` : is?.key || ''}`} issueKey={pr ? pr.issueKey : is?.key} title={pr ? pr.title : is?.title} time={ago(n.createdAt)}
            count={r.count} expanded={r.open} onToggle={() => inbox.toggleExpand(r.issueId)} snoozed={n.snoozedUntil && inbox.tab === 'snoozed' ? 'Snoozed' : undefined}
            chip={cust ? <Chip icon="building">{cust.name}</Chip> : undefined} onOpen={() => { setActive(i); onOpen(n); }} />
        );
      }} />
  );
}
