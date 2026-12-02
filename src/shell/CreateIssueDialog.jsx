import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog } from '../ui-kit/Dialog/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { Input } from '../ui-kit/Input/index.jsx';
import { Select } from '../ui-kit/Select/index.jsx';
import { Banner } from '../ui-kit/Banner/index.jsx';
import { Picker } from '../ui-kit/Picker/index.jsx';
import { Checkbox } from '../ui-kit/Checkbox/index.jsx';
import { Stack } from '../ui-kit/Stack/index.jsx';
import { FormField } from '../ui-kit/FormField/index.jsx';
import { RichTextEditor } from '../ui-kit/RichTextEditor/index.jsx';
import { Dropzone } from '../ui-kit/Dropzone/index.jsx';
import { RowListEditor } from '../ui-kit/RowListEditor/index.jsx';
import { Icon } from '../ui-kit/Icon/index.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { sel } from '../store/index.js';
import { createIssue, deleteIssue } from '../store/thunks.js';
import { applyCreateRelation } from '../store/menuThunks.js';
import { RelationChip } from './create/RelationChip.jsx';
import { useT } from '../i18n/index.jsx';
import { useNavigate } from '../router/index.jsx';
import { TEMPLATES } from './create/config.js';
import { useCreateForm } from './create/useCreateForm.js';
import { Chips } from './create/Chips.jsx';
import { TypeFields } from './create/TypeFields.jsx';
import { CustomerBlock } from './create/Customer.jsx';
import { Duplicates } from './create/Duplicates.jsx';
import { HierarchyFields } from './create/HierarchyFields.jsx';
import { useStructure } from '../store/structure.js';
import { byIdMap, checkParent, subIssueError, setEpicPatch } from '../store/hierarchy.js';
import './create/create.css';

/** Global create modal (C, Alt+C for templates, /new?title= prefill). Spec: ui/issue-create.md. */
export function CreateIssueDialog({ open, onClose, defaultTeamKey, prefill, openTemplates }) {
  const t = useT();
  const dispatch = useDispatch();
  const toast = useToast();
  const nav = useNavigate();
  const types = useSelector(sel.issueTypes.selectAll);
  const teams = useSelector(sel.teams.selectAll);
  const f = useCreateForm({ open, defaultTeamKey, prefill });
  const { form, patch, cfg, missing } = f;
  const [more, setMore] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);
  useEffect(() => { setTplOpen(!!open && !!openTemplates); }, [open, openTemplates]);
  const body = useRef(null);
  const allIssues = useSelector(sel.issues.selectAll);
  const { s: structure } = useStructure();
  const [parentErr, setParentErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const applyTemplate = (id) => {
    const tpl = TEMPLATES.find((x) => x.id === id);
    patch({ typeId: tpl.typeId, title: tpl.title, description: tpl.description, acceptance: tpl.acceptance || '', priority: tpl.priority || 0 });
  };
  const submit = async (keepOpen = more) => {
    if (busy) return;
    if (missing.length) {
      setShowErrors(true);
      body.current?.querySelector(`[data-field="${missing[0]}"] input, [data-field="${missing[0]}"] select, [data-field="${missing[0]}"] button, [data-field="${missing[0]}"] [contenteditable]`)?.focus();
      return;
    }
    const byId = byIdMap(allIssues);
    const parentRow = form.asSubIssue ? allIssues.find((i) => i.key === (form.parentKey || '').trim().toUpperCase()) : (form.epicId ? byId.get(form.epicId) : null);
    const hErr = subIssueError({ asSubIssue: form.asSubIssue, parentId: parentRow?.id }) || (parentRow ? checkParent({ id: '(new)', teamId: form.teamId, typeId: form.typeId, parentId: null }, parentRow, byId, { maxDepth: structure.settings.maxSubIssueDepth }) : null);
    if (hErr && hErr.ok !== true) { setParentErr(hErr.message || 'Parent not valid.'); return; }
    setParentErr('');
    setBusy(true); setErr('');
    try {
      const input = { title: form.title.trim(), description: form.description, teamId: form.teamId, typeId: form.typeId, priority: form.priority, assigneeId: form.assigneeId, labelIds: form.labelIds,
        projectId: form.projectId || (form.epicId && !form.asSubIssue ? setEpicPatch({ projectId: null }, byId.get(form.epicId) || {}).patch.projectId || null : null), ...(parentRow ? { parentId: parentRow.id } : {}), cycleId: form.cycleId || null, dueDate: form.dueDate || null, estimate: form.estimate ? Number(form.estimate) : null, customerId: form.customerId || null,
        acceptanceCriteria: form.acceptance, resolution: form.resolution || null, ...(form.statusId ? { statusId: form.statusId } : {}) };
      const row = await dispatch(createIssue(input));
      if (prefill?.relation) await dispatch(applyCreateRelation(row, prefill.relation));
      for (const s of form.subs.filter((x) => x.title.trim())) await dispatch(createIssue({ title: s.title.trim(), teamId: form.teamId, typeId: 'ty-task', parentId: row.id }));
      toast.push({ title: `${row.key} ${t('toast.created').toLowerCase()}`, kind: 'success', undo: () => dispatch(deleteIssue(row.id, { undo: true })) });
      f.finish(keepOpen); setShowErrors(false);
      if (!keepOpen) { onClose(); nav(`/issue/${row.key}`); }
    } catch (e) { setErr(e.code === 'forbidden' ? t('toast.denied') : `${e.message} (${e.requestId})`); } finally { setBusy(false); }
  };
  const onKey = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); submit(e.shiftKey ? true : more); } };
  return (
    <Dialog open={open} onClose={onClose} title={t('create.new_issue')} size="lg" closeLabel={t('common.close')} className="dq-create"
      footer={<>
        <Checkbox checked={more} onChange={setMore} label={t('create.more')} />
        <Button onClick={onClose} kbd="Esc">{t('common.cancel')}</Button>
        <Button variant="primary" kbd="⌘↵" aria-disabled={missing.length > 0 || undefined} loading={busy} onClick={() => submit()}>{t('create.submit')}</Button>
      </>}>
      <div ref={body} className="dq-create__body" onKeyDown={onKey}>
        {f.draft && <Banner tone="info" title={t('create.draft')} action={<Stack gap="2"><Button size="sm" onClick={f.resume}>{t('create.resume')}</Button><Button size="sm" variant="ghost" onClick={f.discardDraft}>{t('create.discard')}</Button></Stack>}>{t('create.draft.desc')}</Banner>}
        {err && <Banner tone="danger">{err}</Banner>}
        {prefill?.relation && <RelationChip relation={prefill.relation} />}
        <Stack gap="2" wrap>
          <Select aria-label={t('issue.team')} value={form.teamId} onChange={(v) => patch({ teamId: v })} options={teams.map((x) => ({ id: x.id, label: x.name }))} />
          <Select aria-label={t('create.type')} autoFocus value={form.typeId} onChange={(v) => patch({ typeId: v })} options={types.map((x) => ({ id: x.id, label: x.name }))} />
          <span className="dq-create__spacer" />
          <Picker label={t('create.template')} open={tplOpen} onOpenChange={setTplOpen} options={TEMPLATES.map((x) => ({ id: x.id, label: x.name }))} onChange={applyTemplate}
            trigger={<Button size="sm" variant="ghost" icon="sparkle" kbd="⌥C">{t('create.template')}</Button>} />
        </Stack>
        <div data-field="title"><FormField label={t('create.title.placeholder')} required error={showErrors && missing.includes('title') ? t('create.required') : ''}>
          <Input variant="title" value={form.title} onChange={(e) => patch({ title: e.target.value })} placeholder={t('create.title.placeholder')} /></FormField></div>
        <Duplicates title={form.title} relates={form.relates} onRelate={(id) => patch({ relates: [...form.relates, id] })} onOpen={(i) => { onClose(); nav(`/issue/${i.key}`); }} />
        <RichTextEditor label={t('issue.description')} value={form.description} resetKey={`${open}-${form.typeId}-${form.title.length === 0}`} minHeight={96} onChange={(v) => patch({ description: v })} onSubmit={() => submit()} />
        <TypeFields form={form} patch={patch} cfg={cfg} missing={missing} showErrors={showErrors} />
        <HierarchyFields form={form} patch={patch} team={f.team} error={parentErr} />
        <Chips form={form} patch={patch} missing={missing} showErrors={showErrors} />
        {cfg.customer && <CustomerBlock form={form} patch={patch} error={showErrors && missing.includes('customerId')} />}
        <Dropzone files={form.files} onAdd={(x) => patch({ files: [...form.files, ...x] })} onRemove={(i) => patch({ files: form.files.filter((_, j) => j !== i) })} label={t('create.attach')} hint={t('create.attach.hint')} removeLabel={t('common.remove')} />
        <div><Stack gap="2"><Icon name="folder" /><strong>{t('issue.subissues')}</strong></Stack>
          <RowListEditor rows={form.subs} onChange={(subs) => patch({ subs })} addLabel={t('create.add_sub')} placeholder={t('create.sub_title')} label={t('issue.subissues')} /></div>
      </div>
    </Dialog>
  );
}
