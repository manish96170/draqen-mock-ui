const has = (text, w) => text.toLowerCase().includes(w.toLowerCase());
const TEST = { contains: (t, w) => has(t, w), not_contains: (t, w) => !has(t, w), starts_with: (t, w) => t.toLowerCase().startsWith(w.toLowerCase()) };

/** Side-effect-free evaluation of a draft rule against a sample issue. Returns checks + the actions that would run. */
export function dryRun(rule, issue, triggers) {
  const checks = [];
  const trig = triggers.find((t) => t.id === rule.trigger);
  checks.push({ id: 'trigger', ok: true, label: `Trigger: ${trig?.label}`, detail: 'Sample event fired' });
  if (rule.priority) checks.push({ id: 'prio', ok: issue.priority === rule.priority, label: `Priority is ${rule.priority}`, detail: `Sample value: ${issue.priority}` });
  const rows = rule.text.rows.filter((r) => r.text);
  const res = rows.map((r) => ({ id: r.id, ok: TEST[r.op](r.field === 'title' ? issue.title : issue.description || '', r.text),
    label: `${r.field} ${r.op.replace('_', ' ')} "${r.text}"`, detail: `Sample ${r.field}: ${r.field === 'title' ? issue.title : issue.description || '(empty)'}` }));
  checks.push(...res);
  const textOk = !res.length || (rule.text.match === 'all' ? res.every((c) => c.ok) : res.some((c) => c.ok));
  const pass = textOk && (!rule.priority || issue.priority === rule.priority);
  const list = pass ? rule.actions : rule.elseActions;
  const plan = list.map((a) => ({ id: a.id, ok: pass ? true : null, label: `${pass ? 'Would run' : 'Else'}: ${a.type.replace('_', ' ')}${a.text ? ` "${a.text}"` : ''}`,
    detail: rule.delay.on ? `After a delay of ${rule.delay.n} ${rule.delay.unit} (cancelled if the condition stops being true)` : 'Immediately' }));
  return { pass, checks, plan };
}

export const blankRule = () => ({ id: null, name: '', description: '', owner: 'Ada Admin', scope: 'Workspace', runAs: 'system', enabled: false, trigger: 'issue_created', priority: '',
  text: { match: 'all', rows: [] }, actions: [{ id: 'a1', type: 'notify', text: 'New {{issue.priority}} issue {{issue.key}}: {{issue.title}}' }], elseActions: [],
  delay: { on: false, n: 2, unit: 'hours' }, stop: false, allowSelfRetrigger: false });
