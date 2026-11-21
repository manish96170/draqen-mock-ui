/** Provider wording for code reviews: GitLab MR / GitHub PR / Bitbucket PR. */
export const PROVIDERS = {
  gitlab: { id: 'gitlab', name: 'GitLab', pr: 'Merge request', prs: 'Merge requests', short: 'MR', prefix: '!', approve: 'Approve', merge: 'Merge', open: 'Open in GitLab', branch: 'source branch' },
  github: { id: 'github', name: 'GitHub', pr: 'Pull request', prs: 'Pull requests', short: 'PR', prefix: '#', approve: 'Approve', merge: 'Merge pull request', open: 'Open in GitHub', branch: 'head branch' },
  bitbucket: { id: 'bitbucket', name: 'Bitbucket', pr: 'Pull request', prs: 'Pull requests', short: 'PR', prefix: '#', approve: 'Approve', merge: 'Merge', open: 'Open in Bitbucket', branch: 'source branch' },
};
export const providerTerms = (id) => PROVIDERS[id] || PROVIDERS.github;
export const MODES = ['off', 'list', 'full', 'full_ai'];
export const MODE_LABEL = { off: 'Off', list: 'List only', full: 'Full review', full_ai: 'Full review + AI guide' };
export const MERGE_STRATEGIES = [{ id: 'squash', label: 'Squash and merge' }, { id: 'rebase', label: 'Rebase and merge' }, { id: 'merge', label: 'Create a merge commit' }, { id: 'choose', label: 'Choose each time' }];
export const riskLevel = (score) => (score < 25 ? 'Low' : score < 55 ? 'Typical' : score < 80 ? 'High' : 'Very high');
