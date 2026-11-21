import { Picker } from '../../ui-kit/Picker/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { DatePicker } from '../../ui-kit/DatePicker/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { StatusPicker, PriorityPicker, AssigneePicker, LabelPicker } from '../../ui-kit/IssueFields/index.jsx';
import { useRefs } from '../../store/useRefs.js';
import { useT } from '../../i18n/index.jsx';

const EST = ['1', '2', '3', '5', '8', '13'].map((n) => ({ id: n, label: `${n} pts` }));

/** Property chips row; same pickers as the issue page. Required chips show *. */
export function Chips({ form, patch, missing, showErrors }) {
  const t = useT();
  const r = useRefs(form.teamId);
  const proj = r.projects.find((p) => p.id === form.projectId);
  const cyc = r.cycles.find((c) => c.id === form.cycleId);
  const flag = (k) => showErrors && missing.includes(k);
  return (
    <Stack gap="2" wrap role="group" aria-label={t('create.properties')} data-field="priority" className={flag('priority') ? 'dq-create__err' : undefined}>
      <StatusPicker statuses={r.statuses} value={form.statusId || r.statuses[0]?.id} onChange={(v) => patch({ statusId: v })} />
      <PriorityPicker value={form.priority} onChange={(v) => patch({ priority: v })} />
      {missing.includes('priority') && <span aria-hidden="true">*</span>}
      <AssigneePicker members={r.members} value={form.assigneeId} onChange={(v) => patch({ assigneeId: v })} noneLabel={t('create.unassigned')} />
      <LabelPicker labels={r.labels} value={form.labelIds} onChange={(v) => patch({ labelIds: v })} addLabel={t('issue.labels')} />
      <Picker label={t('issue.project')} options={[{ id: '', label: t('create.none') }, ...r.projects.map((p) => ({ id: p.id, label: p.name }))]} value={form.projectId} onChange={(v) => patch({ projectId: v })}
        trigger={<Button variant="ghost" size="sm" icon="folder">{proj?.name || t('issue.project')}</Button>} />
      <Picker label={t('issue.cycle')} options={[{ id: '', label: t('create.none') }, ...r.cycles.map((c) => ({ id: c.id, label: c.name }))]} value={form.cycleId} onChange={(v) => patch({ cycleId: v })}
        trigger={<Button variant="ghost" size="sm" icon="cycle">{cyc?.name || t('issue.cycle')}</Button>} />
      <DatePicker value={form.dueDate} onChange={(v) => patch({ dueDate: v || '' })} placeholder={t('issue.due')} trigger={<Button variant="ghost" size="sm" icon="calendar">{form.dueDate || t('issue.due')}</Button>} />
      <Picker label={t('issue.estimate')} options={EST} value={form.estimate} onChange={(v) => patch({ estimate: v })} trigger={<Button variant="ghost" size="sm" icon="flag">{form.estimate ? `${form.estimate} pts` : t('issue.estimate')}</Button>} />
    </Stack>
  );
}
