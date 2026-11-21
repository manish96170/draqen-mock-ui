import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { supportActions } from '../../store/support.js';

export function RequestDialog({ open, onClose, customers, issues, t }) {
  const toast = useToast();
  const [f, setF] = useState({ customerId: 'c-1', issueId: issues[0]?.id, source: 'email', body: '' });
  const set = (p) => setF({ ...f, ...p });
  const save = () => { supportActions.addRequest(f); toast.push({ title: t('sup.requests.added'), kind: 'success' }); set({ body: '' }); onClose(); };
  return (
    <Dialog open={open} onClose={onClose} title={t('sup.requests.add')} footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" disabled={!f.body.trim()} onClick={save}>{t('common.save')}</Button></>}>
      <Stack dir="col" gap="5" align="stretch">
        <FormField label={t.term('customer')}><Select value={f.customerId} onChange={(v) => set({ customerId: v })} options={customers.map((c) => ({ id: c.id, label: c.name }))} /></FormField>
        <FormField label={t.term('issue')}><Select value={f.issueId} onChange={(v) => set({ issueId: v })} options={issues.map((i) => ({ id: i.id, label: `${i.key} ${i.title}` }))} /></FormField>
        <FormField label={t('sup.requests.source')}><Select value={f.source} onChange={(v) => set({ source: v })} options={['email', 'call note', 'Slack', 'API'].map((x) => ({ id: x, label: x }))} /></FormField>
        <FormField label={t('sup.requests.body')}><Textarea value={f.body} onChange={(e) => set({ body: e.target.value })} /></FormField>
      </Stack>
    </Dialog>
  );
}
