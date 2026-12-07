import { NOW, DAY, iso } from '../prng.js';
import { riskLevel } from './providers.js';
import { enrich } from './enrich.js';

const REPO_DEFAULTS = { allowedMethods: ['squash', 'rebase', 'merge'], queueOnly: false, aiAllowed: true, mergeFromDraqen: true, providerRole: 'write', hook: 'ok', attrsFetchedAt: '2026-11-18T06:12:00Z' };
export const REPOS = [
  { id: 'rp-1', provider: 'gitlab', name: 'acme/checkout', team: 't-eng', codeAccess: true, allowedMethods: ['squash', 'merge'] },
  { id: 'rp-2', provider: 'gitlab', name: 'acme/portal', team: 't-sup', codeAccess: true },
  { id: 'rp-3', provider: 'github', name: 'acme/mobile', team: 't-eng', codeAccess: true, aiAllowed: false, providerRole: 'read' },
  { id: 'rp-4', provider: 'github', name: 'acme/design-system', team: 't-dsn', visibility: 'private', access: ['m-1', 'm-5', 'm-10'], codeAccess: false, aiAllowed: false, attrsFetchedAt: null, queueOnly: true },
  { id: 'rp-5', provider: 'bitbucket', name: 'acme/legacy-erp', team: 't-ops', codeAccess: true, mergeFromDraqen: false, hook: 'polling' },
].map((r) => ({ ...REPO_DEFAULTS, ...r }));
const CHECKS = {
  ok: [['lint', 'passed'], ['unit', 'passed'], ['build', 'passed']], fail: [['lint', 'passed'], ['unit', 'failed'], ['e2e', 'failed']],
  run: [['lint', 'passed'], ['unit', 'running'], ['build', 'running']], none: [],
};
const A = (r, name) => ({ area: r, level: name });
const RISK = {
  l: [8, [A('docs/', 'Low')]], t: [38, [A('src/', 'Typical'), A('tests/', 'Low')]], h: [68, [A('src/ledger/', 'High'), A('src/billing/', 'Typical')]], v: [91, [A('src/ledger/', 'Very high'), A('src/tenants/', 'High'), A('src/cache/', 'Typical')]],
};
const R = (spec) => Object.entries(spec).map(([id, state]) => ({ id, state }));
const D = (lines, files, extra) => ({ lines, files, ...extra });
// repo, title, issue, author, state, reviewers, checks, size [add,del,implAdd,implDel], risk, team, extra
const ROWS = [
  ['rp-1', 'Test stub beginNetepayAttempt in NetepayCheckout mock', 'ENG-1', 'm-2', 'open', { 'm-3': 'approved', 'm-4': 'pending', 'm-1': 'pending' }, 'ok', [98, 27, 28, 10], 't', 't-eng', { diff: D(170, 3), preview: 'https://pr-1.preview.acme.test', stack: ['st-1', 1], labels: ['feature'], age: 1 }],
  ['rp-1', 'Rework ledger reconciliation retries and back-off', 'ENG-3', 'm-3', 'open', { 'm-2': 'changes', 'm-6': 'commented' }, 'fail', [834, 173, 263, 63], 'h', 't-eng', { diff: D(1600, 6), stack: ['st-1', 2], labels: ['tech-debt', 'perf'], age: 3 }],
  ['rp-1', 'Regenerate OpenAPI client and migrate callers', 'ENG-5', 'm-6', 'open', { 'm-3': 'pending', 'm-12': 'pending' }, 'run', [2930, 703, 2108, 540], 'v', 't-eng', { diff: D(5900, 7, { big: true }), stack: ['st-1', 3], labels: ['security'], age: 5, agent: ['m-6', 'claude', 'claude-sonnet-5'] }],
  ['rp-1', 'Fix one-cent rounding drift on invoices', 'ENG-7', 'm-2', 'merged', { 'm-3': 'approved' }, 'ok', [21, 12, 15, 3], 't', 't-eng', { labels: ['bug'], age: 9, merged: 7 }],
  ['rp-1', 'Add idempotency keys to payment attempts', 'ENG-9', 'm-1', 'draft', {}, 'none', [43, 11, 21, 8], 'h', 't-eng', { labels: ['feature'], age: 2 }],
  ['rp-2', 'Portal: show SLA countdown on ticket list', 'ENG-11', 'm-5', 'open', { 'm-2': 'approved', 'm-3': 'approved', 'm-1': 'pending' }, 'ok', [20, 3, 8, 3], 't', 't-eng', { labels: ['customer', 'ux'], age: 4, preview: 'https://pr-12.preview.acme.test' }],
  ['rp-2', 'Portal: keyboard focus order on new ticket form', 'ENG-13', 'm-6', 'open', { 'm-4': 'pending' }, 'ok', [21, 7, 21, 7], 'l', 't-eng', { labels: ['ux'], age: 1 }],
  ['rp-3', 'Mobile: offline queue for comment drafts', 'ENG-15', 'm-2', 'open', { 'm-3': 'changes', 'm-1': 'commented' }, 'fail', [31, 6, 9, 6], 'h', 't-eng', { labels: ['mobile', 'feature'], age: 6 }],
  ['rp-3', 'Mobile: bump React Native to 0.76', 'ENG-17', 'm-11', 'open', { 'm-2': 'pending', 'm-6': 'pending' }, 'run', [25, 4, 15, 0], 'v', 't-eng', { labels: ['tech-debt', 'mobile'], age: 8 }],
  ['rp-3', 'Mobile: fix crash when push token is null', 'ENG-19', 'm-6', 'merged', { 'm-4': 'approved' }, 'ok', [50, 1, 25, 1], 'l', 't-eng', { labels: ['bug', 'mobile'], age: 12, merged: 11 }],
  ['rp-3', 'Mobile: haptics on drag and drop', 'ENG-21', 'm-12', 'closed', { 'm-3': 'changes' }, 'ok', [21, 0, 13, 0], 't', 't-eng', { labels: ['ux'], age: 20 }],
  ['rp-4', 'Tokens: add warning-subtle for dark theme', 'DSN-2', 'm-10', 'open', { 'm-5': 'approved' }, 'ok', [16, 4, 9, 4], 'l', 't-dsn', { labels: ['ux'], age: 2, preview: 'https://pr-9.preview.acme.test' }],
  ['rp-4', 'Button: loading state with aria-busy', 'DSN-4', 'm-10', 'open', { 'm-5': 'pending', 'm-1': 'pending' }, 'ok', [29, 6, 29, 6], 't', 't-dsn', { labels: ['ux'], age: 3 }],
  ['rp-4', 'Docs: contribution guide refresh', 'DSN-6', 'm-5', 'merged', { 'm-10': 'approved' }, 'ok', [33, 6, 12, 3], 'l', 't-dsn', { labels: ['docs'], age: 15, merged: 14 }],
  ['rp-5', 'ERP: map legacy order statuses', 'OPS-3', 'm-11', 'open', { 'm-3': 'pending' }, 'ok', [35, 11, 35, 11], 't', 't-ops', { labels: ['tech-debt'], age: 7 }],
  ['rp-5', 'ERP: lock ledger during month-end close', 'OPS-5', 'm-3', 'open', { 'm-6': 'approved', 'm-11': 'changes', 'm-1': 'pending' }, 'fail', [23, 9, 7, 5], 'v', 't-ops', { labels: ['security'], age: 10 }],
  ['rp-5', 'ERP: nightly export retries', 'OPS-7', 'm-6', 'draft', {}, 'run', [24, 0, 10, 0], 't', 't-ops', { labels: ['feature'], age: 1 }],
  ['rp-1', 'Audit log: record API key rotations', 'ENG-23', 'm-3', 'open', { 'm-2': 'approved' }, 'ok', [36, 3, 14, 0], 't', 't-eng', { labels: ['security'], age: 2, agent: ['m-3', 'codex', 'gpt-5-codex'] }],
  ['rp-1', 'Cache: tenant-scoped keys', 'ENG-25', 'm-6', 'open', { 'm-4': 'pending', 'm-3': 'changes' }, 'ok', [47, 12, 23, 8], 'h', 't-eng', { labels: ['security', 'perf'], age: 4 }],
  ['rp-1', 'Remove dead feature flag checkout_v1', 'ENG-27', 'm-2', 'merged', { 'm-3': 'approved', 'm-6': 'approved' }, 'ok', [38, 11, 18, 5], 'l', 't-eng', { labels: ['tech-debt'], age: 18, merged: 17 }],
  ['rp-2', 'Portal: translate ticket status chips', 'ENG-29', 'm-8', 'open', { 'm-2': 'pending' }, 'ok', [22, 2, 22, 2], 'l', 't-sup', { labels: ['customer'], age: 5 }],
  ['rp-2', 'Portal: CSAT survey link in resolved email', 'ENG-31', 'm-7', 'draft', {}, 'none', [25, 9, 16, 3], 'l', 't-sup', { labels: ['customer'], age: 3 }],
  ['rp-3', 'Mobile: biometric unlock', 'ENG-33', 'm-1', 'open', { 'm-3': 'approved', 'm-2': 'approved' }, 'ok', [26, 8, 26, 8], 'h', 't-eng', { labels: ['mobile', 'security'], age: 6, stack: ['st-2', 1] }],
  ['rp-3', 'Mobile: biometric settings screen', 'ENG-35', 'm-12', 'open', { 'm-4': 'pending' }, 'ok', [32, 7, 32, 7], 't', 't-eng', { labels: ['mobile', 'ux'], age: 5, stack: ['st-2', 2] }],
  ['rp-1', 'Checkout: surface netepay decline reasons', 'ENG-37', 'm-4', 'open', { 'm-2': 'pending' }, 'ok', [37, 5, 15, 4], 't', 't-eng', { labels: ['customer', 'bug'], age: 2, agent: ['m-4', 'draqen', null] }],
  ['rp-4', 'Tokens: mirror checkout colours in the design system', 'ENG-1', 'm-10', 'open', { 'm-5': 'pending' }, 'ok', [14, 2, 14, 2], 'l', 't-dsn', { labels: ['ux'], age: 1 }],
];
const AGENT = ([onBehalfOf, name, model]) => ({ name, model, onBehalfOf });

const RAW = ROWS.map(([repoId, title, issueKey, authorId, state, reviewers, checks, size, risk, teamId, x], i) => {
  const repo = REPOS.find((r) => r.id === repoId), rk = RISK[risk];
  const rv = R(reviewers);
  const stack = x.stack ? { id: x.stack[0], index: x.stack[1], total: ROWS.filter((q) => q[10].stack?.[0] === x.stack[0]).length } : null;
  return {
    id: `pr-${i + 1}`, number: 1200 + i * 7, provider: repo.provider, repoId, repo: repo.name, title, issueKey, authorId, agent: x.agent ? AGENT(x.agent) : null, state, teamId,
    reviewers: rv, review: rv.some((v) => v.state === 'changes') ? 'changes' : rv.length && rv.every((v) => v.state === 'approved') ? 'approved' : 'pending',
    checks: CHECKS[checks].map(([name, st], k) => ({ id: `${i}-${k}`, name, state: st })), size: { add: size[0], del: size[1], implAdd: size[2], implDel: size[3] },
    risk: { score: rk[0], level: riskLevel(rk[0]), areas: rk[1] }, stack, preview: x.preview || null, diff: x.diff || { lines: 24 + (i % 5) * 9, files: 2 }, labels: x.labels,
    base: 'main', head: `${issueKey.toLowerCase()}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28)}`, snooze: null,
    createdAt: iso(NOW - x.age * DAY), updatedAt: iso(NOW - Math.max(0, x.age - 1) * DAY - 3600000), mergedAt: x.merged ? iso(NOW - x.merged * DAY) : null,
  };
});

export const PRS = enrich(RAW);
