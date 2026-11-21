import { RuleBlock } from '../../ui-kit/RuleBlock/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { TextConditions } from '../../ui-kit/TextConditions/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { ActionList } from './ActionList.jsx';

const A = SEEDS.automation;
const FIELDS = [{ id: 'title', label: 'Title' }, { id: 'description', label: 'Description' }];
const SCOPES = ['Workspace', 'Team: Support', 'Team: Platform', 'Issue types: Ticket', 'Project: Checkout'].map((s) => ({ id: s, label: s }));
const RUN_AS = [{ id: 'system', label: 'System (default)' }, { id: 'owner', label: 'Rule owner' }, { id: 'role', label: 'Restricted role: Support agent' }];
const PRIO = [{ id: '', label: 'Any priority' }, ...['Urgent', 'High', 'Medium', 'Low'].map((p) => ({ id: p, label: p }))];
const UNITS = ['minutes', 'hours', 'days'].map((u) => ({ id: u, label: u }));

export function RuleEditor({ rule, onChange }) {
  const set = (patch) => onChange({ ...rule, ...patch });
  return (
    <Stack dir="col" gap="4" align="stretch" grow>
      <Stack gap="4" align="start" wrap>
        <FormField label="Name" required><Input value={rule.name} onChange={(e) => set({ name: e.target.value })} /></FormField>
        <FormField label="Scope"><Select options={SCOPES} value={rule.scope} onChange={(scope) => set({ scope })} /></FormField>
        <FormField label="Run as" hint="Cannot exceed the owner's permissions at publish."><Select options={RUN_AS} value={rule.runAs} onChange={(runAs) => set({ runAs })} /></FormField>
      </Stack>
      <RuleBlock kind="when" title="Trigger">
        <Select aria-label="Trigger" options={A.triggers} value={rule.trigger} onChange={(trigger) => set({ trigger })} />
      </RuleBlock>
      <RuleBlock kind="if" title="Conditions">
        <Select aria-label="Priority condition" options={PRIO} value={rule.priority} onChange={(priority) => set({ priority })} />
        <TextConditions value={rule.text} onChange={(text) => set({ text })} fields={FIELDS} />
      </RuleBlock>
      <RuleBlock kind="then" title="Actions, in order"><ActionList list={rule.actions} onChange={(actions) => set({ actions })} /></RuleBlock>
      <RuleBlock kind="else" title="Optional alternative actions"><ActionList list={rule.elseActions} onChange={(elseActions) => set({ elseActions })} /></RuleBlock>
      <RuleBlock kind="delay" title="Wait before the steps above"
        actions={<Switch label="Delay" checked={rule.delay.on} onChange={(on) => set({ delay: { ...rule.delay, on } })} />}>
        {rule.delay.on && (
          <Stack gap="3">
            <Input aria-label="Delay amount" type="number" min="1" value={rule.delay.n} onChange={(e) => set({ delay: { ...rule.delay, n: Number(e.target.value) } })} />
            <Select aria-label="Delay unit" options={UNITS} value={rule.delay.unit} onChange={(unit) => set({ delay: { ...rule.delay, unit } })} />
            <span>Maximum 30 days. Cancelled if the condition stops being true.</span>
          </Stack>
        )}
      </RuleBlock>
      <Banner tone="info" title="Loop guard.">Chain depth is capped at {A.usage.loopDepth}; a rule cannot re-enter the same chain. Actions done by a rule do not retrigger it.</Banner>
      <Switch label="Allow this rule to be retriggered by its own actions (not recommended)" checked={rule.allowSelfRetrigger} onChange={(allowSelfRetrigger) => set({ allowSelfRetrigger })} />
      <Switch label="Stop processing further rules on this trigger" checked={rule.stop} onChange={(stop) => set({ stop })} />
    </Stack>
  );
}
