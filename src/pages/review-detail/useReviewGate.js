import { useReviewAccounts } from '../../store/useReviewAccounts.js';

const BANNER = {
  none: (n) => ['info', `Connect ${n} to review code in Draqen`, `Code is read with your own ${n} account. Connect it in your code review preferences.`],
  needs_reauth: (n) => ['warning', `Your ${n} connection needs to be renewed`, `The ${n} token expired. Reconnect it in your code review preferences.`],
};

/** Provider-side gates for one PR: the viewer's own linked account (status, banner) and the reasons merging is blocked for provider-side rights. */
export function useReviewGate(pr, repo, terms) {
  const acc = useReviewAccounts();
  const status = acc.mine(pr.provider);
  const mk = BANNER[status]?.(terms.name);
  const mergeReasons = [
    status !== 'active' && `Connect ${terms.name} to merge from Draqen`,
    repo && !repo.mergeFromDraqen && 'Merging from Draqen is turned off for this repository',
    repo?.providerRole === 'read' && `Your ${terms.name} account has read access only`,
  ].filter(Boolean);
  return { status, linked: status === 'active', banner: mk ? { tone: mk[0], title: mk[1], text: mk[2] } : null, mergeReasons };
}
