import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useNavigate } from '../../router/index.jsx';
import { supportActions } from '../../store/support.js';

export function MergeDialog({ open, onClose, tk, all, t, by }) {
  const toast = useToast();
  const nav = useNavigate();
  const options = all.filter((x) => x.id !== tk.id && x.customerId === tk.customerId && x.status !== 'resolved');
  const [target, setTarget] = useState('');
  const pick = target || options[0]?.id;
  const run = () => {
    const undo = supportActions.merge(tk.id, pick, by);
    toast.push({ title: t('sup.ws.merged', { src: tk.key }), undo: () => { undo(); nav(`/support/ticket/${tk.id}`); } });
    onClose(); nav(`/support/ticket/${pick}`);
  };
  return (
    <Dialog open={open} onClose={onClose} title={t('sup.ws.merge')} description={t('sup.ws.merge.desc', { key: tk.key })}
      footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" disabled={!pick} onClick={run}>{t('sup.ws.merge.confirm')}</Button></>}>
      <Stack dir="col" gap="5" align="stretch">
        {options.length ? <FormField label={t('sup.ws.merge.into')}><Select value={pick} onChange={setTarget} options={options.map((x) => ({ id: x.id, label: `${x.key} · ${x.subject}` }))} /></FormField>
          : <Banner tone="warning">{t('sup.ws.merge.none')}</Banner>}
        <Banner tone="info">{t('sup.ws.merge.undo')}</Banner>
      </Stack>
    </Dialog>
  );
}
