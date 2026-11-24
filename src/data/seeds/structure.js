/** Work-structure seed (ADR-015, ui/planning.md 4a, ui/admin-workspace.md 3b to 3f, ui/admin-notifications.md, F25 Usage & limits). */
const day = (n) => new Date(Date.UTC(2026, 10, 24) + n * 86400000).toISOString().slice(0, 10);

export const PROJECT_STATUS_CATEGORIES = [
  { id: 'backlog', name: 'Backlog' }, { id: 'planned', name: 'Planned' }, { id: 'started', name: 'In Progress' }, { id: 'completed', name: 'Completed' }, { id: 'canceled', name: 'Canceled' },
];

export default {
  settings: { initiativesEnabled: false, epicTeams: [], maxSubIssueDepth: 5 },
  initiatives: [
    { id: 'in-1', slug: 'reliability-2027', name: 'Reliability 2027', status: 'started', ownerId: 'm-1', targetDate: day(120), summary: 'Cut incident minutes in half and make the checkout path boringly stable.', projectIds: ['p-1', 'p-3'],
      updates: [{ id: 'iu-1', health: 'on_track', body: 'Error budgets agreed with the teams. Two projects are inside the budget.', authorId: 'm-1', at: '2026-11-12T09:00:00.000Z' }, { id: 'iu-2', health: 'at_risk', body: 'Vendor API access is slow. Dates may move by a week.', authorId: 'm-1', at: '2026-10-28T09:00:00.000Z' }] },
    { id: 'in-2', slug: 'self-serve-growth', name: 'Self-serve growth', status: 'planned', ownerId: 'm-5', targetDate: day(200), summary: 'Let small teams sign up, import and be productive without talking to us.', projectIds: ['p-2'],
      updates: [] },
    { id: 'in-3', slug: 'enterprise-readiness', name: 'Enterprise readiness', status: 'completed', ownerId: 'm-2', targetDate: day(-20), summary: 'SSO, audit and retention shipped.', projectIds: ['p-4'],
      updates: [{ id: 'iu-3', health: 'on_track', body: 'All projects completed. Closing the initiative.', authorId: 'm-2', at: '2026-10-20T09:00:00.000Z' }] },
  ],
  projectStatuses: [
    { id: 'backlog', name: 'Backlog', category: 'backlog', color: '#8A9099', description: 'Idea or request, not scheduled.' },
    { id: 'planned', name: 'Planned', category: 'planned', color: '#6D86CD', description: 'Scheduled with a lead and a date.' },
    { id: 'started', name: 'Started', category: 'started', color: '#E1760F', description: 'Work is under way.', isDefault: true },
    { id: 'paused', name: 'Paused', category: 'started', color: '#D9960B', description: 'Started, waiting on something.' },
    { id: 'completed', name: 'Completed', category: 'completed', color: '#2AA775', description: 'Done.' },
    { id: 'canceled', name: 'Canceled', category: 'canceled', color: '#BA2B57', description: 'Will not be done.' },
  ],
  projectLabels: [
    { id: 'pl-1', name: 'Customer-facing', color: '#6D86CD', archived: false }, { id: 'pl-2', name: 'Platform', color: '#2AA775', archived: false },
    { id: 'pl-3', name: 'Compliance', color: '#BA2B57', archived: false }, { id: 'pl-4', name: 'Experiment', color: '#E1760F', archived: false },
  ],
  updateSchedule: { projects: 'weekly', projectsDay: 'Monday', initiatives: 'monthly', initiativesDay: 'Monday', slackRoute: '#project-updates' },
  issueTemplates: [
    { id: 'it-1', name: 'Bug report', type: 'Bug', scope: 'workspace', isDefault: true, updated: '2026-11-12', owner: 'Ada Lovelace', body: 'Steps to reproduce, expected, actual, environment.', archived: false },
    { id: 'it-2', name: 'Feature request', type: 'Story', scope: 'workspace', isDefault: true, updated: '2026-11-10', owner: 'Ada Lovelace', body: 'Problem, proposal, acceptance criteria.', archived: false },
    { id: 'it-3', name: 'Release checklist', type: 'Task', scope: 'team', team: 'ENG', isDefault: false, updated: '2026-11-03', owner: 'Grace Hopper', body: 'Smoke tests, changelog, rollout plan, rollback plan.', archived: false },
    { id: 'it-4', name: 'Customer escalation', type: 'Support request', scope: 'team', team: 'SUP', isDefault: true, updated: '2026-10-28', owner: 'Support lead', body: 'Customer, impact, timeline, workaround.', archived: false },
  ],
  projectTemplates: [
    { id: 'pt-1', name: 'Feature project', scope: 'workspace', builtin: true, milestones: 4, issues: 6, reminder: false, isDefault: true, updated: '2026-10-01' },
    { id: 'pt-2', name: 'Bug bash', scope: 'workspace', builtin: true, milestones: 1, issues: 3, reminder: false, isDefault: false, updated: '2026-10-01' },
    { id: 'pt-3', name: 'Migration', scope: 'team', team: 'ENG', builtin: false, milestones: 3, issues: 8, reminder: true, isDefault: false, updated: '2026-11-08' },
  ],
  notifications: {
    events: [['assigned', 'Assigned to you'], ['mention', 'Mentioned'], ['comment', 'Comments on subscribed items'], ['status', 'Status changes'], ['due', 'Due date approaching'], ['project_update', 'Project and initiative updates'], ['review', 'Review requested']],
    channels: ['inbox', 'email', 'slack', 'teams', 'push'],
    locked: ['assigned:inbox', 'mention:inbox'],
    defaults: { 'assigned:inbox': true, 'assigned:email': true, 'mention:inbox': true, 'mention:email': true, 'comment:inbox': true, 'status:inbox': true, 'due:inbox': true, 'due:email': true, 'project_update:inbox': true, 'review:inbox': true, 'review:email': true, 'review:slack': true },
    digest: 'daily', quietFrom: '20:00', quietTo: '07:00', quietEnabled: true,
    teamOverrides: [{ team: 'SUP', event: 'status', channel: 'email', on: true }],
  },
  usage: {
    plan: { name: 'Enterprise', seats: 42, seatsUsed: 37, renews: '2027-03-01' },
    meters: [['Members (seats)', 37, 42, ''], ['Issues', 4210, 50000, ''], ['Teams', 4, 25, ''], ['Release scopes', 6, 20, ''], ['Storage', 18, 100, 'GB'], ['API requests today', 8200, 100000, ''], ['AI budget', 31, 100, 'USD']],
    addons: [{ id: 'ad-1', name: 'Collaboration (live cursors)', status: 'active', expires: '2027-03-01', grants: 'Presence and live cursors in issue and doc editors' }, { id: 'ad-2', name: 'Extra storage 100 GB', status: 'available', expires: '', grants: '+100 GB attachment storage' }],
    seatBreakdown: [['Admins', 3], ['Members', 29], ['Guests', 5]],
  },
  connected: [
    { id: 'slack', name: 'Slack', installed: true, linked: 'linked', identity: 'ada.l', hint: 'Notifications and link previews' },
    { id: 'teams', name: 'Microsoft Teams', installed: true, linked: 'expired', identity: 'Ada Lovelace', hint: 'Notifications and link previews' },
    { id: 'gitlab', name: 'GitLab', installed: true, linked: 'linked', identity: 'ada', hint: 'Reviews and branch links' },
    { id: 'github', name: 'GitHub', installed: true, linked: 'not_linked', identity: '', hint: 'Reviews and branch links' },
    { id: 'calendar', name: 'Calendar', installed: true, linked: 'later', identity: '', hint: 'After first release' },
  ],
  asks: [
    { id: 'as-1', source: 'Portal form', address: '/portal/new', team: 'Support', template: 'Customer escalation', status: 'active' },
    { id: 'as-2', source: 'Email', address: 'help@support.acme.test', team: 'Support', template: 'Customer escalation', status: 'active' },
    { id: 'as-3', source: 'Slack form', address: '#ask-engineering', team: 'Engineering', template: 'Bug report', status: 'active' },
    { id: 'as-4', source: 'Widget', address: 'acme.test/app', team: 'Support', template: 'Bug report', status: 'paused' },
  ],
};
