const cat = ['triage', 'backlog', 'unstarted', 'started', 'completed', 'canceled'];
const st = (id, name, category, color, extra = {}) => ({ id, name, category, color, customerLabel: '', pausesSla: false, ...extra });

export default {
  issueTypes: [
    { id: 'epic', name: 'Epic', plural: 'Epics', icon: 'flag', color: '#8e4ec6', level: 1, children: ['story', 'task', 'bug'], workflow: 'software', teams: ['ENG', 'OPS'] },
    { id: 'story', name: 'Story', plural: 'Stories', icon: 'book', color: '#30a46c', level: 2, children: ['task'], workflow: 'software', teams: ['ENG', 'DSN'] },
    { id: 'task', name: 'Task', plural: 'Tasks', icon: 'check', color: '#3e63dd', level: 3, children: [], workflow: 'software', teams: ['ENG', 'DSN', 'OPS'] },
    { id: 'bug', name: 'Bug', plural: 'Bugs', icon: 'warning', color: '#e5484d', level: 3, children: [], workflow: 'software', teams: ['ENG', 'SUP'] },
    { id: 'request', name: 'Support request', plural: 'Support requests', icon: 'inbox', color: '#12a594', level: 3, children: [], workflow: 'support', teams: ['SUP'] },
  ],
  workflows: [
    { id: 'software', name: 'Software delivery', teams: 3, types: 4, issues: 812, strict: true },
    { id: 'support', name: 'Support', teams: 1, types: 1, issues: 143, strict: false },
  ],
  workflowStatuses: {
    software: [st('triage', 'Triage', 'triage', '#8b8fa3'), st('backlog', 'Backlog', 'backlog', '#8b8fa3'), st('todo', 'Todo', 'unstarted', '#3e63dd'),
      st('progress', 'In Progress', 'started', '#f5a30a'), st('review', 'In Review', 'started', '#8e4ec6', { customerLabel: 'In progress' }),
      st('done', 'Done', 'completed', '#30a46c', { customerLabel: 'Resolved' }), st('canceled', 'Canceled', 'canceled', '#8b8fa3'), st('dup', 'Duplicate', 'canceled', '#8b8fa3')],
    support: [st('new', 'New', 'triage', '#8b8fa3'), st('open', 'Open', 'unstarted', '#3e63dd'), st('waiting', 'Waiting on customer', 'started', '#f5a30a', { pausesSla: true, customerLabel: 'Waiting for you' }),
      st('inprog', 'In progress', 'started', '#f5a30a'), st('resolved', 'Resolved', 'completed', '#30a46c'), st('closed', 'Closed', 'completed', '#30a46c')],
  },
  categories: cat,
  statusCounts: { triage: 12, backlog: 240, todo: 96, progress: 41, review: 18, done: 380, canceled: 25, dup: 6, new: 9, open: 30, waiting: 14, inprog: 22, resolved: 51, closed: 17 },
  statusVisibility: { review: ['support-agent'], triage: ['customer'] },
  roles: ['developer', 'dev-lead', 'support-agent', 'qa'],
  fields: [
    ['title', 'Title', 'text', 'builtin'], ['description', 'Description', 'richtext', 'builtin'], ['priority', 'Priority', 'select', 'builtin'], ['assignees', 'Assignees', 'multiuser', 'builtin'],
    ['labels', 'Labels', 'multiselect', 'builtin'], ['estimate', 'Estimate', 'number', 'builtin'], ['due', 'Due date', 'date', 'builtin'], ['environment', 'Environment', 'text', 'builtin'],
    ['developer', 'Developer', 'user', 'role'], ['devlead', 'Dev lead', 'user', 'role'], ['customer_impact', 'Customer impact', 'select', 'custom'], ['repro_url', 'Repro URL', 'url', 'custom'],
  ].map(([id, name, type, kind]) => ({ id, name, type, kind, usage: kind === 'custom' ? 120 : 900 })),
  fieldBase: { visible: true, required: 'never', requiredStatuses: [], custVisible: false, custEdit: 'never', editPerm: 'anyone', label: '', help: '', def: '', group: 'Main', placement: 'create,sidebar' },
  blueprints: [
    { id: 'software', name: 'Software team', version: '2.1', builtin: true, parts: ['Issue types', 'Workflows', 'Roles', 'Field configs', 'Terminology', 'Rules'], applied: true, newer: '2.2' },
    { id: 'support', name: 'Support', version: '1.4', builtin: true, parts: ['Issue types', 'Workflows', 'Field configs', 'SLA', 'Notification defaults'], applied: false },
    { id: 'blank', name: 'Blank', version: '1.0', builtin: true, parts: [], applied: false },
    { id: 'acme-eng', name: 'Acme engineering', version: '0.3', builtin: false, parts: ['Workflows', 'Field configs'], applied: false },
  ],
  teamSettings: {
    General: [['Key', 'ENG', 'team'], ['Private team', false, 'workspace'], ['Default language', 'en', 'workspace']],
    Cycles: [['Cycles enabled', true, 'workspace'], ['Start day', 'Monday', 'workspace'], ['Duration (weeks)', 2, 'workspace'], ['Auto-rollover', true, 'team']],
    Triage: [['Triage enabled', true, 'team'], ['Who can triage', 'dev-lead', 'workspace'], ['Snooze options', '1d, 1w', 'workspace']],
    Estimates: [['Scale', 'points', 'workspace'], ['Time tracking', false, 'workspace', true], ['Customer-visible worklogs', false, 'workspace']],
    'Service desk': [['Service desk enabled', false, 'workspace'], ['CSAT', false, 'workspace'], ['Hide assignee from customers', true, 'workspace']],
    Defaults: [['Default priority', 'none', 'workspace'], ['Auto-assign to self', false, 'team'], ['Default labels', '', 'workspace']],
    Git: [['Branch format', '{key}-{slug}', 'workspace'], ['PR merged status', 'Done', 'team'], ['Auto-link by key', true, 'workspace']],
    Collaboration: [['Threads', true, 'workspace'], ['Edit window (min)', 15, 'workspace'], ['Default comment mode', 'internal', 'team']],
  },
};
