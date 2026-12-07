import { Switch } from '../ui-kit/Switch/index.jsx';
import { useHostConfig } from '../shell/hostConfig.js';

/** Review toolbar section for the AI filter (F31): the four conditions of the box, the provider outcomes and what a real call would send. */
export default function AiDevSection() {
  const [host, setHost] = useHostConfig();
  const on = (k) => host[k] !== false;
  const flag = (k, label, inverse) => <Switch checked={inverse ? !!host[k] : on(k)} onChange={(v) => setHost({ ...host, [k]: v })} label={label} />;
  return (
    <fieldset className="dq-dev__ai" style={{ display: 'grid', gap: 6, margin: 0, padding: 8 }}>
      <legend>Filter with AI (mock)</legend>
      {flag('aiFilterSetting', 'Setting: ai.filter.enabled')}
      {flag('aiProvider', 'Flag: an AI provider is configured')}
      {flag('aiOverBudget', 'Provider: token budget used (box disabled)', true)}
      {flag('aiProviderDown', 'Provider: down, next call fails (ai.unavailable)', true)}
      <p style={{ margin: 0, fontSize: 12 }}>Needs ai.use and the Plus plan too. This mock has no AI: a local rule set answers and nothing leaves the browser. A real call would send only: field keys and comparator names of the registry, your sentence (500 characters at most), the printed current filter, and option words (priority words, status categories, team keys and status names; with the opt-in level also label, project, cycle and release names). Never issue titles, descriptions, comments, member names or ids.</p>
    </fieldset>
  );
}
