import { useSelector } from 'react-redux';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { sel } from '../../store/index.js';
import { useStructure } from '../../store/structure.js';
import { isEpic, epicsOn } from '../../store/hierarchy.js';

/** Epic (only where the team enabled epics) and "create as sub-issue" (a sub-issue always has a parent in the same team). */
export function HierarchyFields({ form, patch, team, error }) {
  const issues = useSelector(sel.issues.selectAll);
  const { s } = useStructure();
  const epics = issues.filter((i) => isEpic(i) && i.teamId === form.teamId);
  const on = epicsOn(team, s.settings) && form.typeId !== 'ty-epic';
  if (!on && form.typeId === 'ty-epic') return null;
  return (
    <Stack dir="col" align="stretch" gap="3" data-field="parentKey">
      {on && !form.asSubIssue && (
        <FormField label="Epic" hint="Optional. The epic's project is copied once when you pick no project.">
          <Select value={form.epicId || ''} onChange={(v) => patch({ epicId: v })} options={[{ id: '', label: 'No epic' }, ...epics.map((e) => ({ id: e.id, label: `${e.key} ${e.title}` }))]} />
        </FormField>
      )}
      <Switch label="Create as a sub-issue" checked={!!form.asSubIssue} onChange={(v) => patch({ asSubIssue: v, ...(v ? { epicId: '' } : { parentKey: '' }) })} />
      {form.asSubIssue && (
        <FormField label="Parent issue" required hint={`Same team as the new issue (${team?.name || ''}).`} error={error}>
          <Input value={form.parentKey || ''} onChange={(e) => patch({ parentKey: e.target.value })} placeholder="e.g. ENG-12" />
        </FormField>
      )}
    </Stack>
  );
}
