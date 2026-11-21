import { useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Kbd } from '../../ui-kit/Kbd/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { useSupport, supportActions } from '../../store/support.js';
import { personaById } from '../../personas/index.js';
import { useT } from '../../i18n/index.jsx';
import { CannedEditor } from './CannedEditor.jsx';

export default function CannedPage() {
  const t = useT();
  const me = personaById(useSelector((s) => s.settings.persona));
  const { canned } = useSupport();
  const [scope, setScope] = useState('all');
  const [edit, setEdit] = useState(null);
  const rows = canned.filter((c) => scope === 'all' || c.scope === scope);
  const cols = [
    { id: 'title', header: t('sup.canned.title_col'), width: 220, render: (c) => <strong>{c.title}</strong> },
    { id: 'shortcut', header: t('sup.canned.shortcut'), width: 110, render: (c) => <Kbd keys={`/${c.shortcut}`} /> },
    { id: 'category', header: t('sup.canned.category'), width: 130, render: (c) => <Chip>{c.category}</Chip> },
    { id: 'scope', header: t('sup.canned.scope'), width: 110, render: (c) => <Chip tone={c.scope === 'shared' ? 'accent' : 'neutral'} icon={c.scope === 'shared' ? 'users' : 'user'}>{t(`sup.scope.${c.scope}`)}</Chip> },
    { id: 'body', header: t('sup.canned.body'), width: 380, render: (c) => c.body },
    { id: 'uses', header: t('sup.canned.uses'), width: 80, render: (c) => c.uses },
    { id: 'act', header: '', width: 60, render: (c) => <IconButton icon="trash" label={t('sup.delete')} size="sm" onClick={() => supportActions.removeCanned(c.id)} /> },
  ];
  return (
    <ListPage title={t('sup.canned.title')} subtitle={t('sup.canned.sub')} actions={<Button variant="primary" icon="plus" onClick={() => setEdit({ scope: 'personal', category: 'General', title: '', shortcut: '', body: '' })}>{t('sup.canned.new')}</Button>}
      toolbar={<Stack grow><Tabs label={t('sup.views')} value={scope} onChange={setScope} tabs={['all', 'shared', 'personal'].map((k) => ({ id: k, label: t(`sup.scope.${k}`) }))} /></Stack>}>
      <DataTable label={t('sup.canned.title')} rows={rows} columns={cols} rowHeight={40} onRowOpen={setEdit} empty={<EmptyState icon="book" title={t('sup.canned.none')} />} />
      <CannedEditor row={edit} onClose={() => setEdit(null)} t={t} owner={me.memberId} />
    </ListPage>
  );
}
