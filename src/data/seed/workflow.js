const st = (wf, list) => list.map(([name, category, color], i) => ({ id: `st-${wf}-${i + 1}`, workflowId: `wf-${wf}`, name, category, order: i, color: color || null }));

export const STATUSES = [
  ...st('software', [['Triage', 'triage'], ['Backlog', 'backlog'], ['Todo', 'unstarted'], ['In Progress', 'started'], ['In Review', 'started'], ['Done', 'completed'], ['Canceled', 'canceled']]),
  ...st('simple', [['Backlog', 'backlog'], ['Todo', 'unstarted'], ['In Progress', 'started'], ['Done', 'completed'], ['Canceled', 'canceled']]),
  ...st('support', [['New', 'triage'], ['Open', 'unstarted'], ['Pending customer', 'started'], ['Resolved', 'completed'], ['Closed', 'completed'], ['Canceled', 'canceled']]),
];

export const WORKFLOWS = [
  { id: 'wf-software', name: 'Software delivery', gates: [{ toCategory: 'completed', requires: 'resolution', message: 'Add resolution notes before completing.' }] },
  { id: 'wf-simple', name: 'Simple', gates: [] },
  { id: 'wf-support', name: 'Support', gates: [{ toCategory: 'completed', requires: 'resolution', message: 'Resolution notes are required to resolve a ticket.' }] },
];

export const ISSUE_TYPES = [
  ['epic', 'Epic', 'flag'], ['story', 'Story', 'book'], ['task', 'Task', 'check'], ['bug', 'Bug', 'warning'],
  ['incident', 'Incident', 'bolt'], ['request', 'Support request', 'inbox'], ['change', 'Change', 'cycle'], ['spike', 'Spike', 'search'],
].map(([k, name, icon]) => ({ id: `ty-${k}`, key: k, name, icon, workflowId: k === 'request' ? 'wf-support' : 'wf-software' }));
