import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Board } from '../../ui-kit/Board/index.jsx';
import { IssueCard } from '../../ui-kit/IssueCard/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { sumEstimate } from '../../store/groupTotal.js';
import { GroupBoard } from '../../groupboard/GroupBoard.jsx';
import { ColumnHead } from './ColumnHead.jsx';
import { useRowExtras } from '../../gitlinks/RowExtras.jsx';

/** Board layout: one column per workflow status; drag to change status (gate prompt applies). Column menus, WIP limits and hidden columns; cards share the issue menu. */
export function BoardView({ groupBy = 'status', ...props }) {
  return groupBy === 'status' ? <StatusBoard {...props} /> : <GroupBoard rows={props.rows} refs={props.refs} onOpen={props.onOpen} renderTotal={props.renderTotal} label={`Board by ${groupBy}`} />;
}

function StatusBoard({ renderTotal, rows, refs, onOpen, onUpdate, onMenu, hidden = {}, wip = {}, collapsed = [], canCreate, onColumnAdd, onColumnAction }) {
  const entities = useSelector((s) => s.issues.entities);
  const by = useMemo(() => {
    const m = {};
    let cur = null;
    for (const r of rows) { if (r.k === 'g') { cur = r.value; m[cur] = []; } else if (cur) m[cur].push(entities[r.id]); }
    return m;
  }, [rows, entities]);
  const columns = refs.statuses.filter((s) => !hidden[s.id]).map((s) => {
    const items = (by[s.id] || []).filter(Boolean);
    return { id: s.id, label: s.name, title: <ColumnHead status={s} count={items.length} wip={wip[s.id]} collapsed={collapsed.includes(s.id)} canCreate={canCreate} onAdd={onColumnAdd} onAction={onColumnAction} />, items: collapsed.includes(s.id) ? [] : items, count: items.length, total: renderTotal?.({ count: items.length, ...sumEstimate(items) }) };
  });
  const hiddenList = refs.statuses.filter((s) => hidden[s.id]);
  const who = (id) => refs.allMembers.find((m) => m.id === id);
  return (
    <>
      <Board columns={columns} onMove={(id, to) => onUpdate(id, { statusId: to })}
        renderCard={(it) => <BoardCard it={it} refs={refs} onOpen={onOpen} onMenu={onMenu} who={who} />} />
      {hiddenList.length > 0 && (
        <aside aria-label="Hidden columns" className="dq-board__hidden">
          <strong>Hidden columns</strong>
          {hiddenList.map((s) => <Button key={s.id} size="sm" variant="ghost" onClick={() => onColumnAction('show', s)}>{s.name} ({(by[s.id] || []).length})</Button>)}
        </aside>
      )}
    </>
  );
}

function BoardCard({ it, refs, onOpen, onMenu, who }) {
  const { prCount, onPrs } = useRowExtras(it.key);
  return (
    <IssueCard issue={{ ...it, labels: it.labelIds.map((l) => refs.labels.find((x) => x.id === l)).filter(Boolean) }} onOpen={onOpen} prCount={prCount} onPrs={onPrs}
      onContextMenu={(e) => { e.preventDefault(); onMenu(it.id, { x: e.clientX, y: e.clientY }); }}
      more={<IconButton size="sm" icon="more" label={`Actions for ${it.key}`} aria-haspopup="menu" onClick={(e) => onMenu(it.id, { rect: e.currentTarget.getBoundingClientRect() })} />}
      priority={<PriorityIcon level={it.priority} />} assignee={it.assigneeId ? <Avatar id={it.assigneeId} name={who(it.assigneeId)?.name} /> : null} />
  );
}
