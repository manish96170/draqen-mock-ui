import { Button } from '../../ui-kit/Button/index.jsx';
import { StatusPicker, PriorityPicker, AssigneePicker } from '../../ui-kit/IssueFields/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useIssueMenu } from '../../actions/IssueActionsProvider.jsx';
import { useT } from '../../i18n/index.jsx';

const more = [['issue.labels', 'Labels', 'tag'], ['issue.project', 'Project', 'folder'], ['issue.cycle', 'Cycle', 'cycle']];
/** Floating bar over a selection: quick pickers, Labels, Project, Cycle, Move, Archive, Delete and the Actions command menu (spec issue-list-surfaces 4). */
export function BulkBar({ selection, refs, onApply, onDelete }) {
  const t = useT();
  const { openMenu, run } = useIssueMenu();
  if (!selection.size) return null;
  const all = () => [...selection.ids];
  const menu = (e, sub) => openMenu({ ids: all(), surface: 'bulk', anchor: { rect: e.currentTarget.getBoundingClientRect() }, sub });
  return (
    <div className="dq-bulkbar" role="toolbar" aria-label="Bulk actions" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', padding: '8px 16px', background: 'var(--dq-bg-selected)', borderBottom: '1px solid var(--dq-border-subtle)' }}>
      <strong aria-live="polite">{t('list.bulk.selected', { count: selection.size })}</strong>
      <PermissionGate perm="issue.update" mode="disable">
        <StatusPicker statuses={refs.statuses} value="" onChange={(v) => onApply(all(), { statusId: v })} />
        <PriorityPicker value={0} onChange={(v) => onApply(all(), { priority: v })} />
        <AssigneePicker members={refs.members} value={null} onChange={(v) => onApply(all(), { assigneeId: v })} />
        {more.map(([sub, label, icon]) => <Button key={sub} size="sm" icon={icon} aria-haspopup="menu" onClick={(e) => menu(e, sub)}>{label}</Button>)}
        <Button size="sm" icon="users" onClick={() => run('issue.moveTeam', all())}>Move</Button>
        <Button size="sm" icon="folder" onClick={() => run('issue.archive', all())}>Archive</Button>
      </PermissionGate>
      <PermissionGate perm="issue.delete"><Button variant="danger" size="sm" icon="trash" onClick={() => onDelete(all())}>Delete</Button></PermissionGate>
      <Button size="sm" icon="more" kbd="Mod+K" aria-haspopup="menu" onClick={(e) => menu(e)}>Actions</Button>
      <span style={{ flex: 1 }} />
      <Button variant="ghost" size="sm" onClick={selection.clear}>{t('common.cancel')}</Button>
    </div>
  );
}
