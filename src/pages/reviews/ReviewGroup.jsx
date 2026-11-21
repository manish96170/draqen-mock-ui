import { PullRequestCard } from '../../ui-kit/PullRequestCard/index.jsx';
import { GroupHeaderRow } from '../../ui-kit/IssueRow/index.jsx';
import { ContextMenu } from '../../ui-kit/Menu/index.jsx';
import { SnoozeMenu, wakeText } from '../../ui-kit/SnoozeMenu/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';

function Rows({ prs, rv, activeId, display, viaTeam, prHref }) {
  return prs.map((pr) => (
    <PullRequestCard key={pr.id} pr={pr} people={rv.people} terms={rv.terms(pr.provider)} href={prHref(pr)} issueLabel={pr.issueKey} current={pr.id === activeId} fields={display.fields}
      viaTeam={viaTeam(pr)} wake={wakeText(pr.snooze)} actions={<SnoozeMenu title={pr.title} snooze={pr.snooze} onSnooze={(s) => rv.snooze(pr.id, s)} />} />
  ));
}

/** One group of the Reviews list: header (chevron, count, right-click "Pin to bottom"), optional sub-groups, rows. */
export function ReviewGroup({ group, depth = 0, pinned, display, api, ...rest }) {
  const closed = display.collapsed.includes(group.key), isPinned = pinned.includes(group.key);
  const menu = [{ id: 'pin', label: isPinned ? 'Unpin' : 'Pin to bottom', icon: 'pin', onSelect: () => api.togglePin(group.key) }, { id: 'col', label: closed ? 'Expand' : 'Collapse', onSelect: () => api.toggleCollapsed(group.key) }];
  return (
    <section aria-label={group.label || 'Pull requests'}>
      {group.label && (
        <ContextMenu label={`${group.label} group`} items={menu}>
          <GroupHeaderRow icon={isPinned ? <Icon name="pin" size={12} title="Pinned to bottom" /> : null} title={group.label} count={group.prs.length} collapsed={closed} onToggle={() => api.toggleCollapsed(group.key)} />
        </ContextMenu>
      )}
      {!closed && (group.children
        ? group.children.map((c) => <ReviewGroup key={c.key} group={c} depth={depth + 1} pinned={pinned} display={display} api={api} {...rest} />)
        : <Rows prs={group.prs} display={display} {...rest} />)}
    </section>
  );
}
