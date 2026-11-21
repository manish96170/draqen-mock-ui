import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Input } from '../../ui-kit/Input/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { createIssue, deleteIssue } from '../../store/thunks.js';
import { useT } from '../../i18n/index.jsx';
import { isCommitEnter } from '../../ui-kit/_core/ime.js';

/** Inline quick-create: type a title, Enter creates (Undo toast). */
export function QuickCreate({ teamId }) {
  const [title, setTitle] = useState('');
  const dispatch = useDispatch();
  const toast = useToast();
  const t = useT();
  const submit = async () => {
    if (!title.trim()) return;
    try {
      const row = await dispatch(createIssue({ title: title.trim(), teamId }));
      setTitle('');
      toast.push({ title: `${row.key} · ${t('toast.created')}`, kind: 'success', undo: () => dispatch(deleteIssue(row.id, { undo: true })) });
    } catch (e) { toast.push({ title: e.code === 'forbidden' ? t('toast.denied') : e.message, kind: 'error' }); }
  };
  return (
    <PermissionGate perm="issue.create">
      <div style={{ width: 260 }}>
        <Input aria-label={t('create.new_issue')} placeholder={`+ ${t('create.new_issue')} — Enter`} value={title}
          onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { if (isCommitEnter(e)) submit(); e.stopPropagation(); }} />
      </div>
    </PermissionGate>
  );
}
