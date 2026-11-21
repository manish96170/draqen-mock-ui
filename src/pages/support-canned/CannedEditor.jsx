import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { supportActions } from '../../store/support.js';

export function CannedEditor({ row, onClose, t, owner }) {
  return row ? <Form key={row.id || 'new'} row={row} onClose={onClose} t={t} owner={owner} /> : null;
}

function Form({ row, onClose, t, owner }) {
  const [f, setF] = useState(row);
  const set = (p) => setF({ ...f, ...p });
  const ok = f.title.trim() && f.body.trim();
  const save = () => { supportActions.saveCanned({ ...f, ownerId: f.ownerId || owner, lang: f.lang || 'en' }); onClose(); };
  return (
    <Dialog open onClose={onClose} size="lg" title={row.id ? t('sup.canned.edit') : t('sup.canned.new')} footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" disabled={!ok} onClick={save}>{t('common.save')}</Button></>}>
      <Stack dir="col" gap="5" align="stretch">
        <FormField label={t('sup.canned.title_col')} required><Input value={f.title} onChange={(e) => set({ title: e.target.value })} /></FormField>
        <Stack gap="5"><FormField label={t('sup.canned.shortcut')}><Input value={f.shortcut} onChange={(e) => set({ shortcut: e.target.value.replace(/\s/g, '') })} /></FormField>
          <FormField label={t('sup.canned.category')}><Input value={f.category} onChange={(e) => set({ category: e.target.value })} /></FormField>
          <FormField label={t('sup.canned.scope')}><Select value={f.scope} onChange={(v) => set({ scope: v })} options={['shared', 'personal'].map((k) => ({ id: k, label: t(`sup.scope.${k}`) }))} /></FormField></Stack>
        <FormField label={t('sup.canned.body')} hint={t('sup.canned.fields')} required><Textarea rows={6} value={f.body} onChange={(e) => set({ body: e.target.value })} /></FormField>
        <Stack gap="2" wrap>{SEEDS.support.mergeFields.map((m) => <Chip key={m} onClick={() => set({ body: `${f.body} {{${m}}}` })}>{`{{${m}}}`}</Chip>)}</Stack>
      </Stack>
    </Dialog>
  );
}
