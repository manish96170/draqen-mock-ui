/** Context menu of a sidebar link (spec issue-list-surfaces 1.1): Inbox has Mark all as read and Badge; every link has Visibility, Customize sidebar... and Copy link. */
export function itemMenu(item, { badge, set, markAllRead, hide, customize, copy }) {
  const base = [
    { id: 'vis', label: 'Visibility', sub: { placeholder: 'Visibility', filter: false, items: [{ id: 'always', label: 'Always', checked: !item.hidden, onSelect: () => item.hidden && hide() }, { id: 'hide', label: 'Hide', checked: !!item.hidden, disabled: !!item.locked, reason: 'This item cannot be hidden', onSelect: () => !item.hidden && hide() }] } },
    { id: 'custom', label: 'Customize sidebar...', onSelect: customize }, { id: 'link', label: 'Copy link', icon: 'link', onSelect: copy },
  ];
  if (item.id !== 'inbox') return base;
  return [{ id: 'read', label: 'Mark all as read', icon: 'check', onSelect: markAllRead },
    { id: 'badge', label: 'Badge', sub: { placeholder: 'Badge', filter: false, items: [['count', 'Count'], ['dot', 'Dot'], ['none', 'None']].map(([id, label]) => ({ id, label, checked: badge === id, announce: `Badge: ${label}`, onSelect: () => set(id) })) } }, ...base];
}
