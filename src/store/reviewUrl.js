/** Provider URL helpers for open-by-URL (F29 4.2): sample links from the seed and the local resolve step (no outbound call, RULE-44). */
const PATH = { github: (r, n) => `github.com/${r}/pull/${n}`, gitlab: (r, n) => `gitlab.com/${r}/-/merge_requests/${n}`, bitbucket: (r, n) => `bitbucket.org/${r}/pull-requests/${n}` };
export const hostUrl = (pr) => `https://${PATH[pr.provider](pr.repo, pr.number)}`;
export const exampleUrls = (prs) => ['github', 'gitlab', 'bitbucket'].map((p) => prs.find((x) => x.provider === p)).filter(Boolean).map(hostUrl);
/** Review id for a parsed provider URL, or null (the neutral "could not find it" answer). */
export const resolveUrl = (prs, p) => prs.find((x) => x.provider === p.provider && x.repo === `${p.owner}/${p.repo}` && x.number === p.number)?.id ?? null;
