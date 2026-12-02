import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';

/** Board column header: status, WIP badge, "+" and the column menu (spec issue-list-surfaces 3.3). */
export function ColumnHead({ status, count, wip, collapsed, canCreate, onAdd, onAction }) {
  const over = wip > 0 && count > wip;
  const items = [
    { id: 'collapse', label: collapsed ? 'Expand column' : 'Collapse column', onSelect: () => onAction('collapse', status) },
    { id: 'select', label: 'Select all in column', onSelect: () => onAction('select', status) },
    { id: 'hide', label: 'Hide column', onSelect: () => onAction('hide', status) },
    { id: 'wip', label: wip ? `Set WIP limit... (${wip})` : 'Set WIP limit...', onSelect: () => onAction('wip', status) },
  ];
  return (
    <>
      <StatusIcon category={status.category} color={status.color} /> {status.name}
      {wip > 0 && <Chip tone={over ? 'danger' : 'neutral'}>{count}/{wip}{over ? ' over limit' : ''}</Chip>}
      {canCreate && <IconButton size="sm" icon="plus" label={`New issue in ${status.name}`} onClick={() => onAdd(status)} />}
      <Menu label={`${status.name} column menu`} trigger={<IconButton size="sm" icon="more" label={`${status.name} column menu`} />} items={items} />
    </>
  );
}
