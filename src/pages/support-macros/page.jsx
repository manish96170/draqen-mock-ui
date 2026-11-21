import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { useSupport, supportActions } from '../../store/support.js';
import { useT } from '../../i18n/index.jsx';
import { MacroEditor } from './MacroEditor.jsx';

export default function MacrosPage() {
  const t = useT();
  const { macros, canned } = useSupport();
  const [edit, setEdit] = useState(null);
  const cols = [
    { id: 'name', header: t('sup.macros.name'), width: 240, render: (m) => <strong>{m.name}</strong> },
    { id: 'reply', header: t('sup.macros.reply'), width: 180, render: (m) => canned.find((c) => c.id === m.replyId)?.title || '—' },
    { id: 'status', header: t('issue.status'), width: 110, render: (m) => <Chip>{t(`sup.status.${m.status}`)}</Chip> },
    { id: 'labels', header: t('issue.labels'), width: 200, render: (m) => m.labels.map((l) => <Chip key={l} icon="tag">{l}</Chip>) },
    { id: 'scope', header: t('sup.canned.scope'), width: 110, render: (m) => <Chip tone={m.scope === 'shared' ? 'accent' : 'neutral'}>{t(`sup.scope.${m.scope}`)}</Chip> },
    { id: 'uses', header: t('sup.macros.uses'), width: 90, render: (m) => m.uses },
    { id: 'act', header: '', width: 60, render: (m) => <IconButton icon="trash" label={t('sup.delete')} size="sm" onClick={() => supportActions.removeMacro(m.id)} /> },
  ];
  return (
    <ListPage title={t('sup.macros.title')} subtitle={t('sup.macros.sub')} actions={<Button variant="primary" icon="plus" onClick={() => setEdit({ name: '', scope: 'personal', replyId: '', status: 'open', assigneeId: '', labels: [] })}>{t('sup.macros.new')}</Button>}>
      <DataTable label={t('sup.macros.title')} rows={macros} columns={cols} rowHeight={40} onRowOpen={setEdit} empty={<EmptyState icon="bolt" title={t('sup.macros.none')} />} />
      <MacroEditor row={edit} onClose={() => setEdit(null)} canned={canned} t={t} />
    </ListPage>
  );
}
