import { SortableList } from '../ui-kit/SortableList/index.jsx';
import { SidebarItem } from './SidebarItem.jsx';

/**
 * One sibling group of nav items. Edit mode wraps them in the shared SortableList (pointer drag + Alt+Up/Down);
 * the group's new order is reported as a list of ids.
 */
export function SidebarTree({ items, editing, depth = 0, label, collapsed, rail, active, onOrder, itemProps }) {
  const row = (i) => (
    <>
      <SidebarItem item={i} label={label(i)} depth={editing ? 0 : depth} editing={editing} rail={rail} active={active(i)} {...itemProps(i)} />
      {i.children && !rail && !collapsed.includes(i.id) && (
        <SidebarTree items={i.children} editing={editing} depth={depth + 1} label={label} collapsed={collapsed} rail={rail} active={active} onOrder={onOrder} itemProps={itemProps} />
      )}
    </>
  );
  if (editing && !rail) {
    return <SortableList plain label={label({ label: '', labelKey: 'shell.primary' })} items={items} onReorder={(next) => onOrder(next.map((x) => x.id))} renderItem={row} />;
  }
  return <>{items.map((i) => <div key={i.id}>{row(i)}</div>)}</>;
}
