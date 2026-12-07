const ALL_STAFF = ['issue.create', 'issue.update', 'issue.resolve', 'issue.delete', 'comment.internal', 'comment.create', 'planning.edit', 'customers.view', 'support.queue',
  'dashboards.view', 'admin.settings', 'admin.workflow', 'admin.access', 'admin.automation', 'admin.data', 'billing.view', 'issue.view', 'review.view', 'review.write', 'review.merge', 'ai.use', 'worklog.create'];
const pick = (...x) => x;

/** Persona = who is "logged in". perms are checked by mock-api and PermissionGate. */
export const PERSONAS = [
  { id: 'admin', label: 'Admin', memberId: 'm-1', kind: 'staff', perms: ALL_STAFF },
  { id: 'superadmin', label: 'Superadmin', memberId: 'm-1', kind: 'staff', perms: [...ALL_STAFF, 'instance.superadmin'] },
  { id: 'developer', label: 'Developer', memberId: 'm-2', kind: 'staff', perms: pick('issue.view', 'ai.use', 'worklog.create', 'issue.create', 'issue.update', 'issue.resolve', 'comment.create', 'comment.internal', 'dashboards.view', 'review.view', 'review.write') },
  { id: 'dev_lead', label: 'Developer lead', memberId: 'm-3', kind: 'staff', perms: pick('issue.view', 'ai.use', 'worklog.create', 'issue.create', 'issue.update', 'issue.resolve', 'issue.delete', 'comment.create', 'comment.internal', 'planning.edit', 'dashboards.view', 'admin.workflow', 'review.view', 'review.write', 'review.merge') },
  { id: 'qa', label: 'QA', memberId: 'm-4', kind: 'staff', perms: pick('issue.view', 'ai.use', 'worklog.create', 'issue.create', 'issue.update', 'comment.create', 'comment.internal', 'dashboards.view', 'review.view', 'review.write') },
  { id: 'pm', label: 'PM', memberId: 'm-5', kind: 'staff', perms: pick('issue.view', 'ai.use', 'worklog.create', 'issue.create', 'issue.update', 'issue.resolve', 'comment.create', 'comment.internal', 'planning.edit', 'dashboards.view', 'customers.view', 'review.view') },
  { id: 'support_agent', label: 'Support agent', memberId: 'm-7', kind: 'staff', perms: pick('issue.view', 'ai.use', 'worklog.create', 'issue.create', 'issue.update', 'issue.resolve', 'comment.create', 'comment.internal', 'customers.view', 'support.queue') },
  { id: 'support_lead', label: 'Support lead', memberId: 'm-8', kind: 'staff', perms: pick('issue.view', 'ai.use', 'worklog.create', 'issue.create', 'issue.update', 'issue.resolve', 'issue.delete', 'comment.create', 'comment.internal', 'customers.view', 'support.queue', 'dashboards.view', 'admin.automation') },
  { id: 'viewer', label: 'Viewer', memberId: 'm-9', kind: 'staff', perms: pick('issue.view', 'dashboards.view', 'review.view') },
  { id: 'customer_admin', label: 'Customer admin', memberId: null, contactId: 'ct-1a', customerId: 'c-1', kind: 'customer', perms: pick('ticket.view', 'ticket.create', 'ticket.view_org', 'comment.create', 'kb.view') },
  { id: 'customer_user', label: 'Customer user', memberId: null, contactId: 'ct-1b', customerId: 'c-1', kind: 'customer', perms: pick('ticket.view', 'ticket.create', 'comment.create', 'kb.view') },
  { id: 'guest', label: 'Guest', memberId: null, kind: 'guest', perms: pick('kb.view') },
];
export const personaById = (id) => PERSONAS.find((p) => p.id === id) || PERSONAS[0];
