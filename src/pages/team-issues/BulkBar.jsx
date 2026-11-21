import { Button } from '../../ui-kit/Button/index.jsx';
import { StatusPicker, PriorityPicker, AssigneePicker } from '../../ui-kit/IssueFields/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useT } from '../../i18n/index.jsx';

/** Appears when rows are selected. Applies one patch to every selected issue. */
export function BulkBar({ selection, refs, onApply, onDelete }) {
  const t = useT();
  if (!selection.size) return null;
  const all = () => [...selection.ids];
  return (
    <div className="dq-bulkbar" role="toolbar" aria-label="Bulk actions" style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '8px 16px', background: 'var(--dq-bg-selected)', borderBottom: '1px solid var(--dq-border-subtle)' }}>
      <strong aria-live="polite">{t('list.bulk.selected', { count: selection.size })}</strong>
      <PermissionGate perm="issue.update" mode="disable">
        <StatusPicker statuses={refs.statuses} value="" onChange={(v) => onApply(all(), { statusId: v })} />
        <PriorityPicker value={0} onChange={(v) => onApply(all(), { priority: v })} />
        <AssigneePicker members={refs.members} value={null} onChange={(v) => onApply(all(), { assigneeId: v })} />
      </PermissionGate>
      <PermissionGate perm="issue.delete"><Button variant="danger" size="sm" icon="trash" onClick={() => onDelete(all())}>Delete</Button></PermissionGate>
      <span style={{ flex: 1 }} />
      <Button variant="ghost" size="sm" onClick={selection.clear}>{t('common.cancel')}</Button>
    </div>
  );
}
