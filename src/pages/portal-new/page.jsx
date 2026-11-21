import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DetailPage } from '../../templates/index.js';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Dropzone } from '../../ui-kit/Dropzone/index.jsx';
import { ArticleSuggestions } from '../../ui-kit/ArticleSuggestions/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { entities } from '../../store/index.js';
import { useKnowledge } from '../../store/knowledge.js';
import { personaById } from '../../personas/index.js';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';

export default function PortalNewPage() {
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const dispatch = useDispatch();
  const p = personaById(useSelector((s) => s.settings.persona));
  const articles = useKnowledge().articles.filter((a) => a.status === 'published' && a.audience !== 'internal');
  const count = useSelector((s) => s.tickets.ids.length);
  const [f, setF] = useState({ subject: '', body: '', category: 'question' });
  const [files, setFiles] = useState([]);
  const set = (x) => setF({ ...f, ...x });
  const submit = () => {
    const id = `tk-${count + 1}`;
    dispatch(entities.tickets.slice.actions.upsertOne({ id, key: `TCK-${100 + count}`, subject: f.subject, customerId: p.customerId, contactId: p.contactId, tier: 'Enterprise', channel: 'portal', status: 'new', priority: 3,
      sla: { state: 'ok', minutesLeft: 480 }, assigneeId: null, createdAt: new Date().toISOString() }));
    toast.push({ title: t('sup.portal.created_toast'), kind: 'success' });
    nav(`/portal/ticket/${id}`);
  };
  return (
    <DetailPage title={t('nav.new_ticket')} meta={<span>{t('sup.portal.new.sub')}</span>} actions={<Button icon="book" onClick={() => nav('/portal/kb')}>{t('nav.kb')}</Button>}>
      <Stack dir="col" gap="6" align="stretch">
        <FormField label={t('sup.queue.subject')} required><Input value={f.subject} onChange={(e) => set({ subject: e.target.value })} /></FormField>
        <ArticleSuggestions articles={articles} query={f.subject} onOpen={() => nav('/portal/kb')} onSolved={() => nav('/portal/tickets')} />
        <FormField label={t('sup.portal.category')}><Select value={f.category} onChange={(v) => set({ category: v })} options={['question', 'problem', 'request'].map((k) => ({ id: k, label: t(`sup.portal.cat.${k}`) }))} /></FormField>
        <FormField label={t('sup.portal.describe')} required><Textarea rows={7} value={f.body} onChange={(e) => set({ body: e.target.value })} /></FormField>
        <Dropzone files={files} onAdd={(x) => setFiles([...files, ...x])} onRemove={(i) => setFiles(files.filter((_, k) => k !== i))} />
        <Stack justify="end"><Button variant="primary" disabled={!f.subject.trim() || !f.body.trim()} onClick={submit}>{t('sup.portal.submit')}</Button></Stack>
      </Stack>
    </DetailPage>
  );
}
