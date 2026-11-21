import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { supportActions } from '../../store/support.js';

export function MacroEditor({ row, onClose, canned, t }) {
  return row ? <Form key={row.id || 'new'} row={row} onClose={onClose} canned={canned} t={t} /> : null;
}

function Form({ row, onClose, canned, t }) {
  const members = useSelector((s) => s.members.ids.map((id) => s.members.entities[id]).filter((m) => m.teamIds.includes('t-sup') || m.role.includes('lead')));
  const [f, setF] = useState({ ...row, labelText: row.labels.join(', ') });
  const set = (p) => setF({ ...f, ...p });
  const save = () => { const { labelText, ...rest } = f; supportActions.saveMacro({ ...rest, labels: labelText.split(',').map((x) => x.trim()).filter(Boolean) }); onClose(); };
  return (
    <Dialog open onClose={onClose} size="lg" title={row.id ? t('sup.macros.edit') : t('sup.macros.new')} description={t('sup.macros.desc')}
      footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" disabled={!f.name.trim()} onClick={save}>{t('common.save')}</Button></>}>
      <Stack dir="col" gap="5" align="stretch">
        <FormField label={t('sup.macros.name')} required><Input value={f.name} onChange={(e) => set({ name: e.target.value })} /></FormField>
        <FormField label={t('sup.macros.reply')}><Select value={f.replyId} onChange={(v) => set({ replyId: v })} options={[{ id: '', label: '—' }, ...canned.map((c) => ({ id: c.id, label: c.title }))]} /></FormField>
        <Stack gap="5"><FormField label={t('issue.status')}><Select value={f.status} onChange={(v) => set({ status: v })} options={['open', 'pending', 'resolved'].map((s) => ({ id: s, label: t(`sup.status.${s}`) }))} /></FormField>
          <FormField label={t('issue.assignee')}><Select value={f.assigneeId || ''} onChange={(v) => set({ assigneeId: v || null })} options={[{ id: '', label: t('sup.macros.keep') }, ...members.map((m) => ({ id: m.id, label: m.name }))]} /></FormField>
          <FormField label={t('sup.canned.scope')}><Select value={f.scope} onChange={(v) => set({ scope: v })} options={['shared', 'personal'].map((k) => ({ id: k, label: t(`sup.scope.${k}`) }))} /></FormField></Stack>
        <FormField label={t('issue.labels')} hint={t('sup.macros.labels.hint')}><Input value={f.labelText} onChange={(e) => set({ labelText: e.target.value })} /></FormField>
      </Stack>
    </Dialog>
  );
}
