export const ROLE_COLS = [
  ['owner', 'Owner', 'internal'], ['admin', 'Admin', 'internal'], ['developer', 'Developer', 'internal'], ['dev_lead', 'Developer lead', 'internal'],
  ['qa', 'QA', 'internal'], ['pm', 'Product manager', 'internal'], ['support_agent', 'Support agent', 'internal'], ['support_lead', 'Support lead', 'internal'],
  ['viewer', 'Viewer', 'internal'], ['customer_admin', 'Customer admin', 'customer'], ['customer_user', 'Customer user', 'customer'], ['guest', 'Guest', 'guest'],
].map(([id, label, type]) => ({ id, label, type }));

/** 17 row groups from catalogs/permissions.md section 5 (a few atoms each for the mock). */
export const PERM_GROUPS = [
  ['Issues', ['issue.read', 'issue.create', 'issue.update', 'issue.delete', 'issue.transition', 'issue.merge', 'issue.history.read']],
  ['Comments and attachments', ['comment.create', 'comment.internal', 'attachment.upload']],
  ['Time tracking', ['worklog.create', 'worklog.edit_any']],
  ['Workflow and transitions', ['workflow.manage', 'workflow.transition.uat.in_progress']],
  ['Fields', ['field.resolution_notes.edit', 'field.manage']],
  ['Labels, components, versions', ['label.manage', 'version.manage']],
  ['Projects and planning', ['project.create', 'cycle.manage', 'roadmap.edit']],
  ['Views, dashboards, docs and KB', ['view.share', 'dashboard.edit', 'kb.publish']],
  ['Customers and service desk', ['customer.manage', 'support.queue', 'sla.view']],
  ['Notifications', ['notification.defaults.manage']],
  ['Automation', ['rule.manage', 'gate.approve']],
  ['Integrations and API', ['integration.manage', 'apikey.manage']],
  ['Data', ['export.run', 'import.run', 'audit.read']],
  ['Language and translation', ['glossary.manage']],
  ['Admin', ['workspace.settings', 'access.manage', 'security.level.manage', 'org.grant.manage']],
  ['Billing', ['billing.view', 'billing.manage']],
  ['Search and AI', ['search.global', 'ai.use']],
].map(([label, atoms], i) => ({ id: `g${i + 1}`, label, children: atoms.map((a) => ({ id: a, label: a })) }));

const allow = (ids, roles, cond) => Object.fromEntries(ids.flatMap((i) => roles.map((r) => [`${i}:${r}`, { state: 'allow', ...(cond ? { cond } : {}) }])));
const ids = PERM_GROUPS.flatMap((g) => g.children.map((c) => c.id));
const STAFF = ['owner', 'admin'];
export const ROLE_VALUES = {
  ...allow(ids, STAFF),
  ...allow(['issue.read', 'issue.create', 'issue.update', 'issue.transition', 'comment.create', 'comment.internal', 'attachment.upload', 'worklog.create', 'search.global', 'ai.use'], ['developer', 'dev_lead', 'qa']),
  ...allow(['gate.approve', 'workflow.manage', 'label.manage', 'issue.merge'], ['dev_lead']),
  ...allow(['project.create', 'cycle.manage', 'roadmap.edit', 'view.share', 'dashboard.edit', 'issue.read', 'issue.create', 'issue.update'], ['pm']),
  ...allow(['issue.read', 'comment.create', 'comment.internal', 'support.queue', 'sla.view', 'customer.manage'], ['support_agent', 'support_lead']),
  ...allow(['issue.read', 'dashboard.edit'], ['viewer']),
  ...allow(['issue.read', 'issue.create', 'comment.create'], ['customer_user', 'customer_admin'], 'same customer'),
  ...allow(['issue.read', 'comment.create'], ['guest'], 'shared items'),
  'issue.delete:developer': { state: 'deny' },
  'workflow.transition.uat.in_progress:developer': { state: 'deny' },
  'issue.update:viewer': { state: 'deny' },
  'issue.update:customer_user': { state: 'allow', cond: 'own only' },
};

export const SCOPE_TYPES = ['team', 'project', 'issue type', 'transition', 'field', 'customer', 'label'];
export const OVERRIDES = [
  { id: 'o1', role: 'developer', scope: 'transition', target: 'UAT -> In Progress', change: 'workflow.transition.uat.in_progress: Deny' },
  { id: 'o2', role: 'support_lead', scope: 'field', target: 'Resolution notes on Support Request', change: 'field.resolution_notes.edit: Allow' },
  { id: 'o3', role: 'customer_user', scope: 'customer', target: 'Acme Corp', change: 'issue.read: Allow (customer filter)' },
];

export const MEMBER_EXTRAS = [
  { id: 'x-1', name: 'Dana Whitfield', email: 'dana@contractor.test', role: 'Guest', type: 'guest', status: 'active', expires: '2026-12-04', teamIds: ['t-eng'] },
  { id: 'x-2', name: 'Omar Haddad', email: 'omar@acme.test', role: 'Developer', type: 'staff', status: 'invited', teamIds: ['t-ops'] },
  { id: 'x-3', name: 'Lena Fischer', email: 'lena@acme.test', role: 'QA', type: 'staff', status: 'suspended', teamIds: ['t-eng'] },
  { id: 'x-4', name: 'Pat Okafor', email: 'pat@globex.test', role: 'Customer admin', type: 'customer', status: 'active', teamIds: [], org: 'Globex' },
  { id: 'x-5', name: 'Mia Chen', email: 'mia@initech.test', role: 'Customer user', type: 'customer', status: 'active', teamIds: [], org: 'Initech' },
];
export const ASSIGNMENTS = [
  { id: 'a1', scope: 'Workspace', target: 'Acme Robotics', role: 'Admin', expires: null },
  { id: 'a2', scope: 'Team', target: 'Support', role: 'Support lead', expires: '2026-12-31' },
  { id: 'a3', scope: 'Project', target: 'Mobile app', role: 'Developer lead', expires: '2027-02-01' },
];
export const GROUPS = [
  { id: 'gr1', name: 'Backend guild', members: 6, roles: ['Developer'], source: 'manual' },
  { id: 'gr2', name: 'Support tier 2', members: 4, roles: ['Support agent'], source: 'manual' },
  { id: 'gr3', name: 'Legal', members: 2, roles: ['Viewer'], source: 'scim' },
  { id: 'gr4', name: 'Release managers', members: 3, roles: ['Developer lead'], source: 'manual' },
];

export const REALMS = [
  { id: 'rl1', name: 'Firebase (staff)', provider: 'firebase', memberType: 'internal', enabled: true, enforce2fa: true, config: { projectId: 'acme-prod', apiKey: '' } },
  { id: 'rl2', name: 'Okta SAML', provider: 'saml', memberType: 'internal', enabled: false, enforce2fa: false, config: { entityId: '', ssoUrl: '', certificate: '' } },
  { id: 'rl3', name: 'Customer OIDC', provider: 'oidc', memberType: 'customer', enabled: true, enforce2fa: false, config: { issuer: 'https://id.globex.test', clientId: 'draqen-portal', clientSecret: '' } },
  { id: 'rl4', name: 'Email and password', provider: 'local', memberType: 'internal', enabled: true, enforce2fa: true, config: { minLength: '12' } },
  { id: 'rl5', name: 'Magic link (guests)', provider: 'magic_link', memberType: 'guest', enabled: true, enforce2fa: false, config: { linkTtlMinutes: '15' } },
];
export const PROVIDER_FIELDS = {
  firebase: ['projectId', 'apiKey'], oidc: ['issuer', 'clientId', 'clientSecret'], saml: ['entityId', 'ssoUrl', 'certificate'], local: ['minLength'], magic_link: ['linkTtlMinutes'],
};
export const PROVIDER_LABEL = { firebase: 'Firebase', oidc: 'OpenID Connect', saml: 'SAML 2.0', local: 'Local password', magic_link: 'Magic link' };

export const ACCESS_REQUESTS = [
  { id: 'ar1', who: 'Linus Torvalds', target: 'Admin > Workflows', reason: 'Need to add a UAT status for release 4.2', requested: '2h ago', status: 'pending' },
  { id: 'ar2', who: 'Margaret Hamilton', target: 'Team Operations (private)', reason: 'Covering the on-call rotation', requested: 'yesterday', status: 'pending' },
  { id: 'ar3', who: 'Tim Berners', target: 'Security level: HR', reason: 'Investigating an onboarding issue', requested: '3d ago', status: 'denied' },
];
export const ELEVATIONS = [
  { id: 'el1', who: 'Grace Hopper', role: 'Admin', reason: 'Production incident INC-88', until: 'in 3h', status: 'active' },
  { id: 'el2', who: 'Alan Turing', role: 'Developer lead', reason: 'Cover release gate approvals', until: 'pending', status: 'pending' },
];
export const REVIEW_ROWS = [
  { id: 'rv1', section: 'Inactive users (90+ days)', count: 3, detail: 'Hedy Lamarr, Lena Fischer, Omar Haddad' },
  { id: 'rv2', section: 'Guests expiring in 14 days', count: 1, detail: 'Dana Whitfield (2026-12-04)' },
  { id: 'rv3', section: 'Active elevated grants', count: 1, detail: 'Grace Hopper as Admin for 3h' },
  { id: 'rv4', section: 'Scoped overrides', count: 3, detail: 'Developer transition deny, Support lead field allow, Acme customer filter' },
  { id: 'rv5', section: 'Users per role', count: 12, detail: 'Admin 1, Developer 4, QA 2, Support 2, PM 1, Viewer 1, Lead 1' },
];

export const CUSTOMER_ORGS = [
  { id: 'c-1', name: 'Acme Corp', domains: ['acme-corp.test', 'acme.io'], tier: 'Enterprise', visibility: 'org', admins: ['Pat Admin <pat@acme-corp.test>'], autoJoin: true },
  { id: 'c-2', name: 'Globex', domains: ['globex.test'], tier: 'Pro', visibility: 'own', admins: ['Pat Okafor <pat@globex.test>'], autoJoin: false },
  { id: 'c-3', name: 'Initech', domains: ['initech.test'], tier: 'Free', visibility: 'own', admins: [], autoJoin: false },
];
export const GRANTS = [
  { id: 'g1', direction: 'by', scope: 'Team: Support', company: 'Globex', level: 'Comment', expires: '2027-01-15', by: 'Ada Lovelace' },
  { id: 'g2', direction: 'by', scope: 'Project: Mobile app', company: 'Initech', level: 'View', expires: '2027-02-10', by: 'Grace Hopper' },
  { id: 'g3', direction: 'with', scope: 'Issue: PLT-204', company: 'Platform Partners', level: 'View', expires: '2026-12-30', by: 'Partner admin' },
];
export const GRANT_SCOPE_COUNTS = { issue: [1, 0], team: [48, 6], project: [31, 3] };

export const SECURITY_LEVELS = [
  { id: 'sl1', key: 'confidential', name: 'Confidential', color: '#C62A2F', owner: 'Ada Lovelace', active: true, issues: 14 },
  { id: 'sl2', key: 'hr', name: 'HR', color: '#8E4EC6', owner: 'Priya Nair', active: true, issues: 6 },
  { id: 'sl3', key: 'legal', name: 'Legal', color: '#D9960B', owner: 'Ada Lovelace', active: true, issues: 3 },
  { id: 'sl4', key: 'incident', name: 'Security incident', color: '#E5484D', owner: 'Grace Hopper', active: false, issues: 0 },
];
export const SUBJECT_TYPES = [['user', 'User'], ['group', 'Group'], ['role', 'Role'], ['dynamic', 'Dynamic']];
export const DYNAMIC_SUBJECTS = [['reporter', 'Reporter of the issue'], ['assignees', 'Assignees of the issue'], ['customer_admins_of_issue_customer', 'Customer admins of the issue customer']];
export const LEVEL_MEMBERS = {
  sl1: [{ type: 'role', value: 'Developer lead' }, { type: 'user', value: 'Ada Lovelace' }, { type: 'dynamic', value: 'reporter' }],
  sl2: [{ type: 'group', value: 'Legal' }, { type: 'user', value: 'Priya Nair' }],
  sl3: [{ type: 'group', value: 'Legal' }, { type: 'dynamic', value: 'assignees' }],
  sl4: [{ type: 'role', value: 'Admin' }],
};
export const LEVEL_DEFAULTS = [
  { id: 'd1', scope: 'team', target: 'Support', level: 'sl1' }, { id: 'd2', scope: 'project', target: 'Mobile app', level: 'sl3' }, { id: 'd3', scope: 'issue_type', target: 'Incident', level: 'sl4' },
];
