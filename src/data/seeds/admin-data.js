/** Seed for data-admin pages (import, sync, export, audit, retention, translation, billing). Fake data only. */
const PEOPLE = [
  { id: 'u1', name: 'Ana Ruiz', email: 'ana@acme.test', match: 'm-1' }, { id: 'u2', name: 'Ben Okoro', email: 'ben@acme.test', match: 'm-2' },
  { id: 'u3', name: 'Chen Li', email: 'chen@acme.test', match: null }, { id: 'u4', name: 'Dana Fox', email: null, match: null },
];
export default {
  importSources: [
    { id: 'linear', label: 'Linear', auth: 'API key or OAuth' }, { id: 'jira-cloud', label: 'Jira Cloud', auth: 'Email + API token' },
    { id: 'jira-server', label: 'Jira Server / Data Center', auth: 'Export file (.zip/.xml) or REST + token' },
    { id: 'github', label: 'GitHub Issues', auth: 'OAuth or token' }, { id: 'csv', label: 'CSV', auth: 'File upload' },
  ],
  importScope: [{ id: 'ENG', label: 'Engineering', count: 1840 }, { id: 'MOB', label: 'Mobile', count: 920 }, { id: 'OPS', label: 'Operations', count: 310 }],
  importPeople: PEOPLE,
  importMaps: {
    status: [['Backlog', 'Backlog'], ['In Progress', 'In progress'], ['In Review', 'In progress'], ['Done', 'Done'], ['Won\'t do', 'Cancelled']],
    priority: [['Highest', 'Urgent'], ['High', 'High'], ['Medium', 'Medium'], ['Low', 'Low']],
    type: [['Bug', 'Bug'], ['Story', 'Feature'], ['Task', 'Task'], ['Epic', 'Epic']],
  },
  importEntities: [{ id: 'issues', label: 'Issues', total: 3070 }, { id: 'comments', label: 'Comments', total: 9120 }, { id: 'attachments', label: 'Attachments', total: 640 }],
  importErrors: [
    { id: 'e1', key: 'ENG-412', msg: 'Attachment over 25 MB limit' }, { id: 'e2', key: 'MOB-88', msg: 'Unmapped status "QA Hold"' },
    { id: 'e3', key: 'ENG-1033', msg: 'Rate limited by source, retried 3x' },
  ],
  importJobs: [
    { id: 'j-31', source: 'Jira Cloud', when: '2026-11-12 09:14', items: 2410, state: 'completed', rollback: true },
    { id: 'j-30', source: 'Linear', when: '2026-11-02 16:40', items: 1204, state: 'rolled back', rollback: false },
    { id: 'j-29', source: 'CSV', when: '2026-10-21 11:02', items: 88, state: 'failed', rollback: true },
  ],
  syncConnectors: [
    { id: 'c1', name: 'Linear ENG', direction: 'two-way', external: 'Linear', lag: 4, last: '2 min ago', errors: 1, state: 'healthy', paused: false },
    { id: 'c2', name: 'Jira SUP', direction: 'in', external: 'Jira Cloud', lag: 42, last: '11 min ago', errors: 5, state: 'degraded', paused: false },
    { id: 'c3', name: 'Jira OPS out', direction: 'out', external: 'Jira Cloud', lag: 0, last: '1 h ago', errors: 0, state: 'paused', paused: true },
  ],
  syncFields: [
    { id: 'status', field: 'Status', owner: 'draqen' }, { id: 'assignee', field: 'Assignee', owner: 'external' },
    { id: 'title', field: 'Title', owner: 'external' }, { id: 'comments', field: 'Comments', owner: 'both' },
  ],
  syncErrors: [
    { id: 's1', connector: 'Jira SUP', item: 'SUP-204', msg: 'Field "Sprint" no longer exists (mapping drift)' },
    { id: 's2', connector: 'Jira SUP', item: 'SUP-310', msg: 'HTTP 429 from Jira' }, { id: 's3', connector: 'Linear ENG', item: 'ENG-77', msg: 'Conflict: both sides changed status' },
  ],
  exportFormats: [['csv', 'CSV'], ['json', 'JSON'], ['xlsx', 'XLSX']],
  exportCompat: [['linear', 'Linear-style CSV'], ['jira', 'Jira-style CSV']],
  exportSchedules: [
    { id: 'x1', name: 'Weekly engineering view', cadence: 'Mondays 06:00', target: 's3://acme-exports/eng', recipients: 'cto@acme.test' },
    { id: 'x2', name: 'Monthly finance CSV', cadence: '1st of month', target: 'email', recipients: 'finance@acme.test' },
  ],
  exportTeams: [{ id: 'eng', name: 'Engineering', view: true, workspace: false }, { id: 'mob', name: 'Mobile', view: true, workspace: false }, { id: 'sup', name: 'Support', view: false, workspace: false }],
  auditEvents: [
    { id: 'a1', at: '2026-11-18 08:02', actor: 'Ana Ruiz', action: 'role.changed', target: 'Developer lead', ip: '10.0.4.2', cat: 'config', entity: 'ENG-12' },
    { id: 'a2', at: '2026-11-18 07:40', actor: 'system', action: 'auth.failed', target: 'ben@acme.test', ip: '203.0.113.9', cat: 'security', entity: null },
    { id: 'a3', at: '2026-11-17 17:21', actor: 'Ben Okoro', action: 'export.workspace', target: 'workspace', ip: '10.0.4.9', cat: 'access', entity: null },
    { id: 'a4', at: '2026-11-17 12:00', actor: 'Ana Ruiz', action: 'workflow.published', target: 'Default workflow', ip: '10.0.4.2', cat: 'config', entity: 'ENG-3' },
    { id: 'a5', at: '2026-11-16 09:12', actor: 'Chen Li', action: 'key.created', target: 'API key ci-bot', ip: '10.0.7.5', cat: 'security', entity: null },
  ],
  auditSinks: [
    { id: 'k1', type: 'S3', target: 's3://acme-audit/stream', status: 'active', live: true }, { id: 'k2', type: 'Webhook', target: 'https://siem.acme.test/in', status: 'active', live: true },
    { id: 'k3', type: 'Syslog', target: '-', status: 'after launch', live: false }, { id: 'k4', type: 'Splunk HEC', target: '-', status: 'after launch', live: false },
  ],
  auditChain: { blocks: 4392, anchoredAt: '2026-11-18 08:00 (hourly, S3 Object Lock, 1 year)' },
  retention: [
    { id: 'purge', label: 'Purge deleted items after', days: 30, bytes: 1.2e9 }, { id: 'archive', label: 'Archive closed items after', days: 365, bytes: 4.8e9 },
    { id: 'rules', label: 'Rule-run logs', days: 90, bytes: 6e8 }, { id: 'hooks', label: 'Webhook delivery logs', days: 30, bytes: 3e8 },
  ],
  retentionItems: [
    { id: 'r1', key: 'ENG-14', title: 'Spike: old CI cache', bytes: 52e6, importance: 'not-important' }, { id: 'r2', key: 'OPS-9', title: 'Legacy audit export', bytes: 210e6, importance: 'not-important' },
    { id: 'r3', key: 'MOB-3', title: 'Release 1.0 assets', bytes: 380e6, importance: 'keep' }, { id: 'r4', key: 'ENG-90', title: 'Load test dumps', bytes: 640e6, importance: 'unmarked' },
  ],
  providers: [
    { id: 'bedrock', name: 'Amazon Bedrock', budget: 200000, used: 128400, on: true }, { id: 'deepl', name: 'DeepL', budget: 100000, used: 91000, on: true },
    { id: 'google', name: 'Google Translate', budget: 50000, used: 0, on: false }, { id: 'libre', name: 'LibreTranslate (self-hosted)', budget: 0, used: 12000, on: true },
  ],
  glossary: [
    { id: 'g1', term: 'Draqen', mode: 'keep', lang: { es: '', fr: '' } }, { id: 'g2', term: 'sprint', mode: 'replace', lang: { es: 'ciclo', fr: 'cycle' } },
    { id: 'g3', term: 'backlog', mode: 'replace', lang: { es: 'trabajo pendiente', fr: 'carnet de commandes' } },
  ],
  translateUsage: [['Jun', 40], ['Jul', 62], ['Aug', 71], ['Sep', 55], ['Oct', 90], ['Nov', 84]],
  billing: {
    plan: 'Pro', seatsPolicy: 'Billed monthly; placeholder users free until claimed', seats: { used: 18, included: 25 },
    meters: [['Seats', 18, 25, ''], ['Storage', 41, 100, 'GB'], ['API calls', 612000, 1000000, '']],
    freeLimits: [['Issues (archived count)', 212, 250, ''], ['Members', 7, 10, ''], ['Teams', 2, 3, '']],
    invoices: [{ id: 'INV-1042', date: '2026-11-01', amount: '$450.00', status: 'paid' }, { id: 'INV-1031', date: '2026-10-01', amount: '$450.00', status: 'paid' }, { id: 'INV-1020', date: '2026-09-01', amount: '$432.00', status: 'paid' }],
    vouchers: { SPRING26: 'Pro, 3 months free' },
  },
};
