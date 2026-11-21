const DAY = 86400000;
const NOW = Date.UTC(2026, 10, 16, 9, 0, 0);
const at = (d) => new Date(NOW - d * DAY).toISOString();
const PLAN = { Enterprise: 'Enterprise 24x7', Business: 'Business', Starter: 'Starter' };
const ARR = { Enterprise: 240000, Business: 72000, Starter: 9000 };
const TIERS = ['Enterprise', 'Business', 'Starter'];
const NAMES = ['Globex', 'Initech', 'Umbrella Corp', 'Hooli', 'Stark Industries', 'Wayne Enterprises', 'Soylent', 'Wonka', 'Cyberdyne', 'Tyrell', 'Oscorp', 'Pied Piper'];
const TIER_OF = ['Enterprise', 'Business', 'Enterprise', 'Business', 'Enterprise', 'Business', 'Starter', 'Starter', 'Enterprise', 'Business', 'Starter', 'Starter'];

const customerExtras = Object.fromEntries(NAMES.map((name, i) => {
  const tier = TIER_OF[i];
  return [`c-${i + 1}`, {
    ownerId: ['m-5', 'm-8', 'm-5', 'm-7', 'm-8', 'm-1'][i % 6], arr: Math.round(ARR[tier] * (0.6 + ((i * 37) % 10) / 10)), health: [82, 64, 38, 91, 55, 74, 29, 88, 47, 70, 95, 61][i],
    lastActivity: at((i * 3) % 14), contract: { plan: PLAN[tier], start: at(300 - i * 10).slice(0, 10), end: at(-(60 + i * 25)).slice(0, 10) },
    slaPolicy: tier === 'Enterprise' ? 'sp-1' : 'sp-3', calendar: tier === 'Enterprise' ? 'cal-2' : 'cal-1', projects: [`p-${(i % 6) + 1}`, `p-${((i + 2) % 6) + 1}`],
    notes: `Renewal discussion planned for Q${(i % 4) + 1}. Primary contact prefers email. ${i % 3 === 0 ? 'Flagged: executive sponsor escalated twice this year.' : ''}`,
    flags: i % 5 === 2 ? ['Escalation risk'] : i % 4 === 0 ? ['Strategic'] : [],
    settings: { visibility: i % 4 === 1 ? 'own' : 'org', hideLabel: i % 5 === 3, filter: [], assignee: 'name' },
  }];
}));

const bodies = ['Export to CSV times out on large projects', 'Need SSO with Okta SCIM provisioning', 'Dark mode for the customer portal', 'Webhook retries should back off', 'Bulk edit of custom fields',
  'Audit log export to S3', 'Mobile push notifications for mentions', 'Slack thread sync is flaky', 'Per-project permissions', 'API rate limit visibility', 'SLA pause on waiting for customer', 'Roadmap sharing with customers'];
const sources = ['email', 'call note', 'Slack', 'API'];
const requests = bodies.flatMap((body, k) => Array.from({ length: 1 + ((k * 5) % 4) + (k % 3) }, (_, j) => ({
  id: `rq-${k}-${j}`, customerId: `c-${((k * 3 + j * 5) % 12) + 1}`, issueId: `iss-${k + 1}`, body, source: sources[(k + j) % 4], createdAt: at(k + j * 4),
})));

const canned = (id, title, shortcut, category, body, scope = 'shared') => ({ id, title, shortcut, category, body, scope, ownerId: scope === 'personal' ? 'm-7' : 'm-8', lang: 'en', uses: 10 + id.length * 17 });
const cannedResponses = [
  canned('cr-1', 'Greeting', 'hi', 'General', 'Hi {{customer.name}}, thanks for reaching out. I am {{agent.first_name}} and I will help you today.'),
  canned('cr-2', 'Need more details', 'details', 'Triage', 'Could you share the steps to reproduce, the browser and the time it happened? Screenshots help a lot.'),
  canned('cr-3', 'Request logs', 'logs', 'Triage', 'Please attach the HAR file or console logs from the failing request so we can trace it on our side.'),
  canned('cr-4', 'Known issue', 'known', 'Incidents', 'This is a known issue and engineering is working on a fix. I will update you here as soon as it ships.'),
  canned('cr-5', 'Password reset', 'reset', 'Account', 'You can reset your password from the sign-in page using "Forgot password". The link expires after one hour.'),
  canned('cr-6', 'Closing, resolved', 'done', 'General', 'I am glad we could resolve this. I will close the ticket now; reply any time to reopen it.'),
  canned('cr-7', 'Feature request logged', 'fr', 'Product', 'Thanks for the idea. I added it to our requests for {{customer.name}}; it counts towards demand when we plan the roadmap.', 'personal'),
];

const macros = [
  { id: 'mc-1', name: 'Close as duplicate', scope: 'shared', replyId: 'cr-6', status: 'resolved', assigneeId: null, labels: ['duplicate'], uses: 128 },
  { id: 'mc-2', name: 'Escalate to engineering', scope: 'shared', replyId: 'cr-4', status: 'open', assigneeId: 'm-3', labels: ['escalated'], uses: 64 },
  { id: 'mc-3', name: 'Ask for logs and wait', scope: 'shared', replyId: 'cr-3', status: 'pending', assigneeId: null, labels: [], uses: 212 },
  { id: 'mc-4', name: 'Log feature request', scope: 'personal', replyId: 'cr-7', status: 'resolved', assigneeId: null, labels: ['feature-request'], uses: 17 },
];

const csat = Array.from({ length: 72 }, (_, i) => {
  const score = [5, 5, 4, 5, 3, 4, 2, 5, 4, 1, 5, 4][(i * 7) % 12];
  return { id: `cs-${i + 1}`, ticketId: `tk-${(i % 40) + 1}`, agentId: ['m-7', 'm-8', 'm-1'][i % 3], teamId: 't-sup', score, sent: i % 9 !== 0, at: at((i * 5) % 90),
    comment: score >= 4 ? ['Fast and friendly.', 'Solved in one reply.', '', 'Great help, thanks!'][i % 4] : score === 3 ? 'OK, but took a while.' : ['Had to explain the problem three times.', 'No fix yet.'][i % 2] };
});

export default { customerExtras, tiers: TIERS, requests, cannedResponses, macros, csat, mergeFields: ['customer.name', 'agent.first_name', 'ticket.key'] };
