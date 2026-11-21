/** Seed for the Superadmin console (instance level). Fake data only. */
export default {
  workspaces: [
    { id: 'w1', name: 'Acme Inc', plan: 'Enterprise', state: 'active', seats: 120, internal: false }, { id: 'w2', name: 'Draqen internal', plan: 'Enterprise', state: 'active', seats: 40, internal: true },
    { id: 'w3', name: 'Globex', plan: 'Plus', state: 'suspended', seats: 35, internal: false }, { id: 'w4', name: 'Initech trial', plan: 'Pro', state: 'trial', seats: 6, internal: false },
  ],
  licences: [
    { id: 'l1', workspace: 'Initech trial', phase: 'trial', day: 12, readonly: [] }, { id: 'l2', workspace: 'Hooli trial', phase: 'grace', day: 41, readonly: ['project:Billing'] },
    { id: 'l3', workspace: 'Pied Piper', phase: 'banned', day: 75, readonly: ['team:Legal'] },
  ],
  banFlags: { account_banned: true, data_extraction_prohibited: true, banned_at: '2026-10-01T00:00:00Z', reason: 'trial_expired', read_only_exceptions: ['team:Legal'], support_url: 'https://draqen.test/support' },
  abuse: [
    { id: 'ab1', candidate: 'Initech trial 2', matched: 'Initech trial', score: 0.93, signals: 'same payment fingerprint, similar domain', state: 'open' },
    { id: 'ab2', candidate: 'hoolie-dev', matched: 'Hooli trial', score: 0.78, signals: 'same IP range', state: 'open' },
  ],
  automation: [
    { id: 'au1', workspace: 'Hooli trial', kind: 'signup burst', count: 48, when: '2026-11-17 22:10', action: 'captcha enforced' },
    { id: 'au2', workspace: 'unknown', kind: 'scripted API token creation', count: 12, when: '2026-11-18 03:31', action: 'flagged' },
  ],
  programs: [
    { id: 'edu', label: 'Education', discount: '100% for 12 months', redeemed: 31 }, { id: 'np', label: 'Non-profit', discount: '75% ongoing', redeemed: 12 }, { id: 'startup', label: 'Startup', discount: '50% for 12 months', redeemed: 54 },
  ],
  queues: [
    { id: 'q1', name: 'imports', depth: 2, failed: 1, paused: false, last: '1 min ago' }, { id: 'q2', name: 'sync-events', depth: 140, failed: 5, paused: false, last: '3 s ago' },
    { id: 'q3', name: 'exports', depth: 0, failed: 0, paused: false, last: '2 h ago' }, { id: 'q4', name: 'translation', depth: 31, failed: 2, paused: true, last: '9 min ago' },
    { id: 'q5', name: 'retention-sweep', depth: 0, failed: 0, paused: false, last: 'nightly 02:00' },
  ],
  health: [['API p95', '84 ms', 'healthy'], ['DB connections', '62%', 'healthy'], ['Queue lag (max)', '41 s', 'degraded'], ['Workspaces', '4', 'healthy'], ['Storage', '1.4 TB', 'healthy']],
};
