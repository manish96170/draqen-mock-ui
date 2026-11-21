const DAY = 86400000;
const NOW = Date.UTC(2026, 10, 16, 9, 0, 0);
const at = (d) => new Date(NOW - d * DAY).toISOString();
const p = (...x) => x.map((s) => `<p>${s}</p>`).join('');

const categories = [
  { id: 'kc-1', title: 'Getting started', parentId: null, audience: 'public' },
  { id: 'kc-2', title: 'Account and security', parentId: null, audience: 'customers' },
  { id: 'kc-3', title: 'Single sign-on', parentId: 'kc-2', audience: 'customers' },
  { id: 'kc-4', title: 'Integrations', parentId: null, audience: 'public' },
  { id: 'kc-5', title: 'Agent runbooks', parentId: null, audience: 'internal' },
];

const A = (n, title, category, status, audience, extra = {}) => ({
  id: `ka-${n}`, title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''), category, status, audience, tiers: [], lang: 'en', group: `kg-${n}`,
  tags: title.toLowerCase().split(' ').filter((w) => w.length > 3), summary: `How to: ${title.toLowerCase()}.`, ownerId: `m-${(n % 5) + 1}`, reviewDue: at(-30 + n * 9),
  scheduledAt: null, views: 40 + n * 53, helpful: 10 + n * 4, notHelpful: n % 4, deflected: n * 3, updatedAt: at(n * 2),
  body: p(`${title} step by step.`, 'Open Settings, choose the section and follow the prompts.', 'Contact support if the steps do not work.'), seoTitle: '', seoDescription: '', ...extra,
});

const articles = [
  A(1, 'Getting started with Acme', 'kc-1', 'published', 'public'),
  A(2, 'Reset your password', 'kc-2', 'published', 'customers'),
  A(3, 'Export your data', 'kc-2', 'review', 'customers'),
  A(4, 'Understanding SLAs and response times', 'kc-1', 'published', 'customers', { tiers: ['Enterprise', 'Business'] }),
  A(5, 'Single sign-on setup with Okta', 'kc-3', 'draft', 'customers', { tiers: ['Enterprise'] }),
  A(6, 'Connecting Slack', 'kc-4', 'scheduled', 'public', { scheduledAt: at(-4) }),
  A(7, 'Webhook signatures', 'kc-4', 'published', 'public'),
  A(8, 'Escalating a P1 outage', 'kc-5', 'published', 'internal'),
  A(9, 'Refund policy macros', 'kc-5', 'review', 'internal'),
  A(10, 'Keyboard shortcuts', 'kc-1', 'published', 'public'),
  A(11, 'Restablecer su contraseña', 'kc-2', 'published', 'customers', { lang: 'es', group: 'kg-2' }),
  A(12, 'Réinitialiser votre mot de passe', 'kc-2', 'draft', 'customers', { lang: 'fr', group: 'kg-2' }),
];

const versions = articles.flatMap((a) => [3, 2, 1].map((v) => ({
  id: `kv-${a.id}-${v}`, articleId: a.id, n: v, authorId: `m-${((v + 1) % 5) + 1}`, at: at(a.views % 9 + v * 6),
  body: v === 3 ? a.body : a.body.replace('follow the prompts', v === 2 ? 'follow the on-screen prompts' : 'press Next').replace('</p><p>Contact', v === 1 ? '</p><p>Note: beta feature.</p><p>Contact' : '</p><p>Contact'),
})));

const docTemplates = [
  { id: 'dt-1', title: 'Meeting notes', icon: 'calendar', html: '<h2>Agenda</h2><ul><li>Item</li></ul><h2>Decisions</h2><p></p><h2>Action items</h2><ul data-type="taskList"><li>Owner: task</li></ul>' },
  { id: 'dt-2', title: 'Spec', icon: 'book', html: '<h2>Problem</h2><p></p><h2>Proposal</h2><p></p><h2>Alternatives</h2><p></p><h2>Open questions</h2><p></p>' },
  { id: 'dt-3', title: 'Runbook', icon: 'terminal', html: '<h2>When to use</h2><p></p><h2>Steps</h2><ol><li>Check dashboards</li></ol><h2>Rollback</h2><p></p>' },
  { id: 'dt-4', title: 'Cycle review', icon: 'cycle', html: '<h2>Goals</h2><p></p><h2>Shipped</h2><p>See #ENG-1</p><h2>Learnings</h2><p></p>' },
];

const D = (n, title, parentId, teamId, html) => ({ id: `kd-${n}`, title, parentId, teamId, html, ownerId: `m-${(n % 4) + 1}`, updatedAt: at(n), scope: teamId ? 'team' : 'workspace' });
const docs = [
  D(1, 'Engineering handbook', null, 't-eng', '<h2>Welcome</h2><p>How we build software at Acme. See #ENG-3 for the current migration and @Ada Lovelace for questions.</p><p>Release trains ship every Tuesday.</p>'),
  D(2, 'Release process', 'kd-1', 't-eng', '<h2>Release train</h2><p>Cut the branch on Monday, verify on Tuesday.</p><ol><li>Freeze</li><li>Verify</li><li>Ship</li></ol>'),
  D(3, 'On-call runbook', 'kd-1', 't-ops', '<h2>Paging</h2><p>Acknowledge within 5 minutes. Escalate after 15.</p>'),
  D(4, 'Design principles', null, 't-dsn', '<h2>Principles</h2><p>Dense, calm, keyboard first.</p>'),
  D(5, 'API conventions', 'kd-1', 't-eng', '<h2>Errors</h2><p>Use problem+json everywhere.</p>'),
  D(6, 'Incident template', null, 't-ops', '<h2>Summary</h2><p>What happened?</p>'),
  D(7, 'Company handbook', null, null, '<h2>Mission</h2><p>Build robots that help.</p>'),
];
const docVersions = docs.flatMap((d) => [1, 2, 3].map((n) => ({ id: `dv-${d.id}-${n}`, docId: d.id, n, authorId: `m-${n}`, at: at(d.updatedAt.length % 7 + n * 3),
  html: n === 3 ? d.html : d.html.replace('<p>', n === 2 ? '<p>Draft: ' : '<p>Early: ') })));
const docComments = [
  { id: 'dc-1', docId: 'kd-1', authorId: 'm-2', at: at(2), anchor: 'Release trains ship every Tuesday.', body: 'Is Tuesday still right for EU hours?', resolved: false },
  { id: 'dc-2', docId: 'kd-1', authorId: 'm-3', at: at(1), anchor: null, body: 'Great start. Please link the incident template.', resolved: false },
  { id: 'dc-3', docId: 'kd-2', authorId: 'm-1', at: at(3), anchor: 'Cut the branch on Monday', body: 'Add the freeze checklist.', resolved: true },
];

export default { categories, articles, versions, docTemplates, docs, docVersions, docComments };
