import { useEffect, useRef } from 'react';
import { VirtualList } from '../../ui-kit/VirtualList/index.jsx';
import { GroupHeaderRow } from '../../ui-kit/IssueRow/index.jsx';
import { ContextMenu } from '../../ui-kit/Menu/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Skeleton } from '../../ui-kit/Skeleton/index.jsx';
import { useEvent } from '../../store/useEvent.js';
import { IssueRowConnected } from './IssueRowConnected.jsx';
import { GroupActions, groupMenuItems } from './GroupActions.jsx';

/** Virtualised grouped issue list; rows come from the query worker. */
export function IssueListView({ rows, loading, density, refs, selection, active, setActive, onOpen, onUpdate, picker, setPicker, onToggleGroup, listRef, emptyAction, emptyTitle, emptyDesc, show, onMenu, canCreate, onGroupAdd, onGroupAction, renderTotal }) {
  const rowH = density === 'comfortable' ? 40 : 32;
  const own = useRef(null);
  const ref = listRef || own;
  const onSelect = useEvent((id, v, e) => selection.toggle(id, v, e.nativeEvent?.shiftKey));
  const onOpenS = useEvent(onOpen);
  const onUpdateS = useEvent(onUpdate);
  const onMenuS = useEvent(onMenu);
  const onPickerClose = useEvent(() => { setPicker(null); ref.current?.element?.focus(); });
  useEffect(() => { if (active >= rows.length && rows.length) setActive(rows.length - 1); }, [rows.length, active, setActive]);
  if (loading && !rows.length) return <div style={{ padding: 16 }}><Skeleton lines={8} height={20} /></div>;
  if (!rows.length) return <EmptyState icon="list" title={emptyTitle} description={emptyDesc} action={emptyAction} />;
  return (
    <VirtualList role="list" ref={ref} label="Issues" count={rows.length} rowHeight={rowH} activeIndex={active} onActiveChange={setActive}
      getRowKey={(i) => (rows[i].k === 'g' ? rows[i].key : rows[i].id)}
      renderRow={(i, on) => {
        const r = rows[i];
        if (r.k === 'g') {
          return (
            <ContextMenu label={`${r.title} group`} items={groupMenuItems(r, onGroupAction)}>
              <GroupHeaderRow title={r.title} count={r.count} total={renderTotal?.(r)} collapsed={r.collapsed} icon={r.field === 'status' ? <StatusIcon category={r.category} /> : null} onToggle={() => onToggleGroup(r.key)}
                actions={<GroupActions row={r} canCreate={canCreate} onAdd={onGroupAdd} onAction={onGroupAction} />} />
            </ContextMenu>
          );
        }
        return (
          <IssueRowConnected id={r.id} statuses={refs.statuses} members={refs.members} labels={refs.labels} projects={refs.projects} cycles={refs.cycles} show={show} active={on} selected={selection.has(r.id)}
            onSelect={onSelect} onOpen={onOpenS} onUpdate={onUpdateS} onMenu={onMenuS} openKind={picker?.id === r.id ? picker.kind : null} onPickerClose={onPickerClose} />
        );
      }} />
  );
}
