const rule = (id, name, scope, owner, enabled, trigger, lastRun, result, extra = {}) => ({ id, name, scope, owner, enabled, trigger, lastRun, result, state: 'published', failures: 0, order: Number(id.slice(2)), ...extra });

export default {
  rules: [
    rule('r-1', 'Reopen on customer reply', 'Team: Support', 'Sam Support', true, 'comment_added', '2026-11-18 09:12', 'ran'),
    rule('r-2', 'Escalate on SLA breach', 'Workspace', 'Ada Admin', true, 'sla_breach', '2026-11-18 08:40', 'ran'),
    rule('r-3', 'PR opened -> In Review', 'Team: Platform', 'Dev Lead', true, 'git_pr', '2026-11-17 17:03', 'ran'),
    rule('r-4', 'PR merged -> Code Merged', 'Team: Platform', 'Dev Lead', true, 'git_pr', '2026-11-17 17:30', 'skipped'),
    rule('r-5', 'Close stale waiting-on-customer', 'Issue types: Ticket', 'Sam Support', true, 'schedule', '2026-11-18 02:00', 'ran', { failures: 3 }),
    rule('r-6', 'Notify #refunds on refund text', 'Workspace', 'Ada Admin', false, 'issue_created', '2026-11-12 11:00', 'failed', { failures: 10, state: 'draft' }),
    rule('r-7', 'Auto-assign by component', 'Project: Checkout', 'Dev Lead', true, 'issue_created', '2026-11-18 09:50', 'ran'),
    rule('r-8', 'Parent done when children done', 'Workspace', 'Ada Admin', true, 'status_changed', '2026-11-16 14:21', 'skipped'),
  ],
  triggers: [
    ['issue_created', 'Issue created'], ['issue_updated', 'Issue updated'], ['status_changed', 'Status changed'], ['field_changed', 'Field changed'],
    ['comment_added', 'Comment added'], ['schedule', 'Schedule (cron / relative)'], ['sla_breach', 'SLA warning or breach'], ['git_pr', 'Git PR event'], ['incoming_webhook', 'Incoming webhook'],
  ].map(([id, label]) => ({ id, label })),
  actions: [
    ['set_status', 'Set status'], ['set_priority', 'Set priority'], ['set_assignee', 'Set assignee'], ['add_comment', 'Add comment'], ['notify', 'Notify (email / Slack / Teams / inbox)'],
    ['call_webhook', 'Call webhook'], ['create_issue', 'Create sub-issue / linked issue'], ['cascade', 'Cascade to parent / children'], ['add_label', 'Add label'],
  ].map(([id, label]) => ({ id, label })),
  smartValues: [
    { id: 'issue.key', sample: 'DQ-123' }, { id: 'issue.title', sample: 'Refund fails at checkout' }, { id: 'issue.priority', sample: 'Urgent' },
    { id: 'issue.assignee.name', sample: 'Sam Support' }, { id: 'issue.team.name', sample: 'Support' }, { id: 'trigger.comment.body', sample: 'Still broken for me' },
    { id: 'trigger.actor.name', sample: 'Priya (customer)' }, { id: 'now', sample: '2026-11-18 10:00' },
  ],
  sampleIssue: { key: 'DQ-123', title: 'Refund fails at checkout', priority: 'Urgent', status: 'Waiting on customer', team: 'Support', labels: ['billing'] },
  templates: [
    ['t-1', 'Auto-assign by component', 'issue_created'], ['t-2', 'Escalate on SLA breach', 'sla_breach'], ['t-3', 'Reopen on customer reply', 'comment_added'],
    ['t-4', 'Close stale waiting-on-customer', 'schedule'], ['t-5', 'Notify on high priority', 'issue_updated'], ['t-6', 'PR opened -> In Review', 'git_pr'],
    ['t-7', 'PR merged -> Code Merged', 'git_pr'], ['t-8', 'Parent done when children done', 'status_changed'],
  ].map(([id, name, trigger]) => ({ id, name, trigger })),
  runs: [
    { id: 'run-1', ruleId: 'r-1', at: '2026-11-18 09:12', matched: true, result: 'ok', ms: 84, summary: 'Set status Reopened; comment added', reason: 'Comment from customer on a Waiting issue' },
    { id: 'run-2', ruleId: 'r-4', at: '2026-11-17 17:30', matched: false, result: 'skipped', ms: 12, summary: 'No actions', reason: 'Condition "PR is merged" failed: PR state was "open"' },
    { id: 'run-3', ruleId: 'r-6', at: '2026-11-12 11:00', matched: true, result: 'error', ms: 301, summary: 'Notify failed', reason: 'Channel #refunds was deleted. Rule auto-disabled after 10 consecutive failures' },
    { id: 'run-4', ruleId: 'r-5', at: '2026-11-18 02:00', matched: true, result: 'ok', ms: 1200, summary: 'Closed 4 issues', reason: 'Schedule fired; 4 matched' },
    { id: 'run-5', ruleId: 'r-2', at: '2026-11-18 08:40', matched: false, result: 'skipped', ms: 9, summary: 'Blocked by loop guard', reason: 'Same rule already ran in this chain (depth 2 of 5)' },
  ],
  usage: { used: 41200, limit: 50000, plan: 'Plus', maxActions: 20, maxRules: 500, loopDepth: 5, autoDisableAfter: 10 },
  gates: [
    { id: 'g-1', workflow: 'Software', transition: 'In Progress -> Code Review', type: 'required_fields', message: 'Add an estimate before review.' },
    { id: 'g-2', workflow: 'Software', transition: 'Code Review -> Code Merged', type: 'pr_merged', message: 'The pull request must be merged first.' },
    { id: 'g-3', workflow: 'Support', transition: 'Any -> Resolved', type: 'required_fields', message: 'Choose a resolution before resolving.' },
    { id: 'g-4', workflow: 'Support', transition: 'Resolved -> Closed', type: 'role_in', message: 'Only Support leads can close.' },
  ],
  incoming: [
    { id: 'iw-1', ruleId: 'r-3', url: 'https://api.draqen.test/v1/webhooks/in/r-3', secretHint: 'whsec_••••a91f', allowList: '', lastReceipt: '2026-11-17 17:03', mapping: 'issue.key = $.pull_request.title' },
    { id: 'iw-2', ruleId: 'r-7', url: 'https://api.draqen.test/v1/webhooks/in/r-7', secretHint: 'whsec_••••3c20', allowList: '10.0.0.0/8', lastReceipt: '2026-11-18 09:50', mapping: 'issue.title = $.alert.name' },
  ],
};
