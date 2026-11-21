import { PRS, REPOS } from '../review/prs.js';
import { PROVIDERS } from '../review/providers.js';
import { ACCOUNTS } from '../review/accounts.js';
import { PROVIDER_LABELS } from '../review/enrich.js';

/** Code review seed: repos and ~25 PRs/MRs across GitLab, GitHub and Bitbucket. Diffs are generated lazily (async) with `diffFor(prId)`. `accounts` = per-user provider token status. */
export default { repos: REPOS, prs: PRS, providers: PROVIDERS, accounts: ACCOUNTS, labels: PROVIDER_LABELS, diffFor: async (id) => (await import('../review/diffs.js')).seedDiff(PRS.find((p) => p.id === id)) };
