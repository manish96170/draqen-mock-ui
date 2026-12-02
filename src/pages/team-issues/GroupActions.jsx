import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';

/** Group header hover actions: "+" (new issue in the group) and the header menu (spec issue-list-surfaces 3.2). */
export function GroupActions({ row, canCreate, onAdd, onAction }) {
  return (
    <>
      {canCreate && <IconButton size="sm" icon="plus" label={`New issue in ${row.title}`} onClick={(e) => onAdd(row, e.shiftKey)} />}
      <Menu label={`${row.title} group menu`} trigger={<IconButton size="sm" icon="more" label={`${row.title} group menu`} />} items={groupMenuItems(row, onAction)} />
    </>
  );
}
export const groupMenuItems = (row, onAction) => [
  { id: 'collapse', label: row.collapsed ? 'Expand' : 'Collapse', shortcut: 'Left', onSelect: () => onAction('collapse', row) },
  { id: 'collapse-all', label: 'Collapse all', onSelect: () => onAction('collapseAll', row) },
  { separator: true },
  { id: 'select', label: 'Select all in group', onSelect: () => onAction('select', row) },
  { id: 'hide', label: 'Hide group', onSelect: () => onAction('hide', row) },
];
