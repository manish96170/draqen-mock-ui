export default {
  cards: [
    { id: 'gitlab', title: 'GitLab', group: 'git', status: 'connected', scope: 'Workspace', lastEvent: 'MR merged, 12 min ago' },
    { id: 'github', title: 'GitHub', group: 'git', status: 'error', scope: 'Workspace', lastEvent: 'Token expired' },
    { id: 'bitbucket', title: 'Bitbucket', group: 'git', status: 'off', scope: 'Workspace' },
    { id: 'slack', title: 'Slack', group: 'chat', status: 'connected', scope: 'Workspace', lastEvent: 'Posted to #support-escalations' },
    { id: 'teams', title: 'Microsoft Teams', group: 'chat', status: 'off', scope: 'Workspace' },
    { id: 'email', title: 'Email', group: 'email', status: 'connected', scope: 'Workspace', lastEvent: 'Inbound ticket, 3 min ago' },
    { id: 'salesforce', title: 'Salesforce', group: 'crm', status: 'off', scope: 'Workspace', plan: 'Enterprise', feature: 'crm' },
    { id: 'hubspot', title: 'HubSpot', group: 'crm', status: 'off', scope: 'Workspace', plan: 'Enterprise', feature: 'crm' },
  ],
  repos: [
    { id: 'rp-1', provider: 'GitLab', repo: 'acme/checkout', team: 'Platform', branchFormat: '{key}-{slug}', target: 'main' },
    { id: 'rp-2', provider: 'GitLab', repo: 'acme/portal', team: 'Support', branchFormat: '{key}/{slug}', target: 'develop' },
    { id: 'rp-3', provider: 'GitHub', repo: 'acme/mobile', team: 'Platform', branchFormat: '{key}-{slug}', target: 'main' },
  ],
  statusMap: [
    { id: 'sm-1', event: 'PR opened', status: 'In Review' }, { id: 'sm-2', event: 'PR merged', status: 'Code Merged' },
    { id: 'sm-3', event: 'PR closed (not merged)', status: '(no change)' },
  ],
  channels: ['#support-escalations', '#refunds', '#internal-dev', '#customer-acme (external)'],
  routes: [
    { id: 'rt-1', name: 'Refund + chargeback', target: '#refunds', match: 'all', rows: [{ id: 'a', field: 'title', op: 'contains', text: 'refund' }, { id: 'b', field: 'description', op: 'contains', text: 'chargeback' }] },
    { id: 'rt-2', name: 'Outage keywords', target: '#support-escalations', match: 'any', rows: [{ id: 'c', field: 'title', op: 'contains', text: 'outage' }, { id: 'd', field: 'title', op: 'contains', text: 'down' }] },
  ],
  email: {
    provider: 'ses', domain: 'support.acme.test',
    dns: [{ id: 'spf', name: 'SPF', ok: true, detail: 'v=spf1 include:amazonses.com ~all' }, { id: 'dkim', name: 'DKIM', ok: true, detail: '3 CNAME records found' }, { id: 'dmarc', name: 'DMARC', ok: false, detail: 'No _dmarc TXT record found' }],
    addresses: [{ id: 'ea-1', address: 'help@support.acme.test', team: 'Support', type: 'Ticket', template: 'Default' }, { id: 'ea-2', address: 'billing@support.acme.test', team: 'Support', type: 'Billing', template: 'Billing' }],
    suppressed: [{ id: 'su-1', address: 'old@client.test', reason: 'Hard bounce', at: '2026-11-10' }, { id: 'su-2', address: 'angry@client.test', reason: 'Complaint', at: '2026-11-02' }],
    templateEvents: ['Ticket received', 'Status changed', 'Agent reply'],
  },
  crm: [
    { id: 'cm-1', draqen: 'Customer.name', crm: 'Account.Name' }, { id: 'cm-2', draqen: 'Customer.tier', crm: 'Account.Tier__c' }, { id: 'cm-3', draqen: 'Customer.owner', crm: 'Account.OwnerId' },
  ],
  webhooks: [
    { id: 'wh-1', url: 'https://hooks.acme.test/draqen', resources: ['Issue', 'Comment'], team: 'All teams', enabled: true, internal: false, restricted: false, failing: 0, lastDelivery: '2026-11-18 09:40' },
    { id: 'wh-2', url: 'https://audit.acme.test/in', resources: ['Issue', 'IssueSLA'], team: 'Support', enabled: true, internal: true, restricted: false, failing: 4, lastDelivery: '2026-11-18 09:31' },
    { id: 'wh-3', url: 'https://old.acme.test/hook', resources: ['Project'], team: 'All teams', enabled: false, internal: false, restricted: false, failing: 20, lastDelivery: '2026-11-14 22:10', autoDisabled: true },
  ],
  deliveries: [
    { id: 'd-1', webhookId: 'wh-1', at: '2026-11-18 09:40', event: 'Issue.update', status: 200, attempts: 1, ms: 120 },
    { id: 'd-2', webhookId: 'wh-2', at: '2026-11-18 09:31', event: 'IssueSLA.breached', status: 500, attempts: 3, ms: 2400 },
    { id: 'd-3', webhookId: 'wh-3', at: '2026-11-14 22:10', event: 'Project.update', status: 410, attempts: 5, ms: 90 },
    { id: 'd-4', webhookId: 'wh-1', at: '2026-11-18 09:12', event: 'Comment.create', status: 200, attempts: 1, ms: 98 },
  ],
  apiKeys: [
    { id: 'k-1', name: 'CI deploy bot', owner: 'App: ci-bot', kind: 'Workspace', scope: 'write', teams: 'Platform', expires: '2027-02-01', lastUsed: '2026-11-18 09:44' },
    { id: 'k-2', name: 'My laptop', owner: 'Ada Admin', kind: 'Personal', scope: 'read', teams: 'All', expires: '2026-12-31', lastUsed: '2026-11-17 18:02' },
    { id: 'k-3', name: 'Reporting export', owner: 'App: bi-sync', kind: 'Workspace', scope: 'read', teams: 'All', expires: '2026-11-25', lastUsed: '2026-11-05 07:00' },
  ],
  oauthApps: [
    { id: 'oa-1', name: 'Zapier', developer: 'Zapier Inc', scopes: 'read, write', actor: 'On behalf of user', status: 'pending', users: 0 },
    { id: 'oa-2', name: 'Raycast', developer: 'Raycast', scopes: 'read', actor: 'On behalf of user', status: 'approved', users: 14 },
    { id: 'oa-3', name: 'Shadow CRM sync', developer: 'Unknown', scopes: 'admin', actor: 'App user', status: 'pending', users: 0 },
  ],
  mcp: {
    enabled: true, url: 'https://mcp.draqen.test/v1', dcr: false,
    tools: [['search_issues', 'read', true], ['get_issue', 'read', true], ['create_issue', 'write', true], ['update_issue', 'write', false], ['add_comment', 'write', true], ['delete_issue', 'admin', false]]
      .map(([id, scope, allowed]) => ({ id, scope, allowed })),
    log: [{ id: 'ml-1', at: '2026-11-18 09:30', client: 'Claude Desktop', tool: 'search_issues', result: 'ok' }, { id: 'ml-2', at: '2026-11-18 09:31', client: 'Claude Desktop', tool: 'update_issue', result: 'denied' }, { id: 'ml-3', at: '2026-11-17 16:10', client: 'Cursor', tool: 'create_issue', result: 'ok' }],
  },
  api: { plan: 'Plus', requests: { used: 3980, limit: 5000, window: '1 hour' }, cost: { used: 410000, limit: 3000000, window: '1 hour' },
    headers: 'X-RateLimit-Requests-Limit: 5000\nX-RateLimit-Requests-Remaining: 1020\nX-RateLimit-Requests-Reset: 1763460000\nX-RateLimit-Complexity-Limit: 3000000\nX-RateLimit-Complexity-Remaining: 2590000' },
};
