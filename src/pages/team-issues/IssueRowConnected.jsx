import { memo, useMemo, useState } from 'react';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { useSelector } from 'react-redux';
import { IssueRow } from '../../ui-kit/IssueRow/index.jsx';
import { StatusPicker, PriorityPicker, AssigneePicker } from '../../ui-kit/IssueFields/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { personaById } from '../../personas/index.js';
import { NOW, DAY } from '../../data/prng.js';
import { useRowExtras } from '../../gitlinks/RowExtras.jsx';

const cycleTag = (c) => (c ? `C${c.number}` : '');
const ago = (iso) => { const d = Math.max(0, Math.round((NOW - Date.parse(iso)) / DAY)); return d < 1 ? 'today' : d < 30 ? `${d}d` : `${Math.round(d / 30)}mo`; };

/** One list row bound to the store: inline pickers (status / priority / assignee) with optimistic updates. */
export const IssueRowConnected = memo(function IssueRowConnected({ id, statuses, members, labels, projects, cycles, show, selected, active, onSelect, onOpen, onUpdate, openKind, onPickerClose, onMenu }) {
  const issue = useSelector((s) => s.issues.entities[id]);
  const [armed, setArmed] = useState(false);
  const { prCount, onPrs, releaseOf } = useRowExtras(issue?.key);
  const me = useSelector((s) => personaById(s.settings.persona).memberId);
  const view = useMemo(() => issue && ({ ...issue, labels: (issue.labelIds || []).map((l) => labels.find((x) => x.id === l)).filter(Boolean) }), [issue, labels]);
  if (!view) return null;
  const live = armed || !!openKind;
  const arm = () => setArmed(true);
  const st = statuses.find((x) => x.id === issue.statusId);
  const who = members.find((m) => m.id === issue.assigneeId);
  const ctxMenu = (e) => { e.preventDefault(); const kb = e.button === 0 && !e.clientX && !e.clientY; onMenu(id, kb ? { rect: e.currentTarget.getBoundingClientRect() } : { x: e.clientX, y: e.clientY }); };
  const closing = (kind) => (o) => { if (!o && openKind === kind) onPickerClose(); };
  return (
    <IssueRow issue={view} selected={selected} active={active} onSelect={onSelect} onOpen={onOpen} updated={ago(issue.updatedAt)} created={ago(issue.createdAt)} onPointerEnter={arm} onFocus={arm} onContextMenu={ctxMenu} show={show} prCount={prCount} onPrs={onPrs}
      extras={{ creator: members.find((m) => m.id === issue.creatorId)?.name, release: releaseOf[id], links: (issue.relations || []).length, timeInStatus: ago(issue.updatedAt) }}
      project={projects.find((p) => p.id === issue.projectId)?.name} cycle={cycleTag(cycles.find((c) => c.id === issue.cycleId))} onChip={(kind) => onMenu(id, { rect: document.querySelector(`[data-issue-id="${id}"] .dq-irow__chip`)?.getBoundingClientRect() || { x: 200, y: 200 } }, kind === 'project' ? 'issue.project' : 'issue.cycle')}
      more={<IconButton size="sm" icon="more" label={`Actions for ${issue.key}`} aria-haspopup="menu" onClick={(e) => onMenu(id, { rect: e.currentTarget.getBoundingClientRect() })} />}
      swipe={{ start: { label: 'Assign me', onAction: () => onUpdate(id, { assigneeId: me }) }, end: { label: 'Done', onAction: () => { const done = statuses.find((x) => x.category === 'completed'); if (done) onUpdate(id, { statusId: done.id }); } } }}
      priority={!live ? <span className="dq-btn dq-btn--ghost dq-btn--sm"><PriorityIcon level={issue.priority} /></span> : <PriorityPicker bare value={issue.priority} onChange={(v) => onUpdate(id, { priority: v })} open={openKind === 'priority' ? true : undefined} onOpenChange={closing('priority')} />}
      status={!live ? <span className="dq-btn dq-btn--ghost dq-btn--sm"><StatusIcon category={st?.category} color={st?.color} /></span> : <StatusPicker bare statuses={statuses} value={issue.statusId} onChange={(v) => onUpdate(id, { statusId: v })} open={openKind === 'status' ? true : undefined} onOpenChange={closing('status')} />}
      assignee={!live ? <span className="dq-btn dq-btn--ghost dq-btn--sm"><Avatar id={who?.id} name={who?.name} size={16} /></span> : <AssigneePicker bare members={members} value={issue.assigneeId} onChange={(v) => onUpdate(id, { assigneeId: v })} open={openKind === 'assignee' ? true : undefined} onOpenChange={closing('assignee')} />} />
  );
});
