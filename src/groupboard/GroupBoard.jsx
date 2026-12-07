import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Board } from '../ui-kit/Board/index.jsx';
import { IssueCard } from '../ui-kit/IssueCard/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { PriorityIcon } from '../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../ui-kit/Avatar/index.jsx';
import { Chip } from '../ui-kit/Chip/index.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { useIssueMenu } from '../actions/IssueActionsProvider.jsx';
import { useIssueActions } from '../store/useIssueActions.js';
import { columnsOf, dropPatch } from '../store/groupDrop.js';
import { GatePromptDialog } from '../ui-kit/GatePromptDialog/index.jsx';

/**
 * Board whose columns are the group rows of a query (parent, team, or any grouping): used by the team board for Parent issue and by the saved-view board.
 * A drop follows `dropPatch` (F08 9.4): Other parents is read-only, a team drop opens the Move to team dialog and applies nothing until it confirms.
 */
export function GroupBoard({ rows, refs, onOpen, label = 'Board', renderTotal }) {
  const entities = useSelector((s) => s.issues.entities);
  const toast = useToast();
  const { openMenu, dialog } = useIssueMenu();
  const { update, gate } = useIssueActions();
  const cols = useMemo(() => columnsOf(rows, entities), [rows, entities]);
  const who = (id) => refs.allMembers.find((m) => m.id === id);
  const columns = cols.map(({ row, items }) => ({
    id: row.key, label: row.title, items, count: items.length,
    title: <>{row.title}{row.readOnly && <Chip tone="neutral">Read-only</Chip>}</>,
    total: renderTotal?.(row, items),
  }));
  const onMove = (id, to) => {
    const col = cols.find((c) => c.row.key === to);
    const issue = entities[id];
    if (!col || !issue) return;
    const r = dropPatch(issue, col.row, entities);
    if (r.error) toast.push({ title: r.error, kind: 'warning' });
    else if (r.dialog) dialog('moveTeam', [id], { teamId: r.teamId });
    else if (r.patch) update(id, r.patch);
  };
  return (
    <>
      <Board label={label} columns={columns} onMove={onMove}
        renderCard={(it) => <IssueCard issue={{ ...it, labels: (it.labelIds || []).map((l) => refs.labels.find((x) => x.id === l)).filter(Boolean) }} onOpen={onOpen}
          onContextMenu={(e) => { e.preventDefault(); openMenu({ ids: [it.id], surface: 'board', anchor: { x: e.clientX, y: e.clientY } }); }}
          more={<IconButton size="sm" icon="more" label={`Actions for ${it.key}`} aria-haspopup="menu" onClick={(e) => openMenu({ ids: [it.id], surface: 'board', anchor: { rect: e.currentTarget.getBoundingClientRect() } })} />}
          priority={<PriorityIcon level={it.priority} />} assignee={it.assigneeId ? <Avatar id={it.assigneeId} name={who(it.assigneeId)?.name} /> : null} />} />
      <GatePromptDialog {...gate} />
    </>
  );
}
