import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Board } from '../../ui-kit/Board/index.jsx';
import { IssueCard } from '../../ui-kit/IssueCard/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';

/** Board layout: one column per workflow status; drag to change status (gate prompt applies). */
export function BoardView({ rows, refs, onOpen, onUpdate }) {
  const entities = useSelector((s) => s.issues.entities);
  const columns = useMemo(() => {
    const by = {};
    let cur = null;
    for (const r of rows) { if (r.k === 'g') { cur = r.value; by[cur] = []; } else if (cur) by[cur].push(entities[r.id]); }
    return refs.statuses.map((s) => ({ id: s.id, label: s.name, title: <><StatusIcon category={s.category} color={s.color} /> {s.name}</>, items: (by[s.id] || []).filter(Boolean), count: (by[s.id] || []).length }));
  }, [rows, refs.statuses, entities]);
  const who = (id) => refs.allMembers.find((m) => m.id === id);
  return (
    <Board columns={columns} onMove={(id, to) => onUpdate(id, { statusId: to })}
      renderCard={(it) => <IssueCard issue={{ ...it, labels: it.labelIds.map((l) => refs.labels.find((x) => x.id === l)).filter(Boolean) }} onOpen={onOpen}
        priority={<PriorityIcon level={it.priority} />} assignee={it.assigneeId ? <Avatar id={it.assigneeId} name={who(it.assigneeId)?.name} /> : null} />} />
  );
}
