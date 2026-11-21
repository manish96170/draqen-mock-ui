/** Provider URL -> Draqen route (F29 4.2, RULE-44): github.com/{o}/{r}/pull/{n}, gitlab.com/{group...}/{r}/-/merge_requests/{n}, bitbucket.org/{w}/{r}/pull-requests/{n}. */
export const ROUTE_PATTERN = '/r/{provider}/{owner}/{repo}/pull/{n}';
const HOSTS = { 'github.com': 'github', 'gitlab.com': 'gitlab', 'bitbucket.org': 'bitbucket' };
const PATHS = {
  github: /^\/([^/]+)\/([^/]+)\/pull\/(\d+)(?:\/.*)?$/,
  gitlab: /^\/((?:[^/]+\/)*[^/]+)\/([^/]+)\/-\/merge_requests\/(\d+)(?:\/.*)?$/,
  bitbucket: /^\/([^/]+)\/([^/]+)\/pull-requests\/(\d+)(?:\/.*)?$/,
};

/** @returns {{ok:true, provider:string, owner:string, repo:string, number:number, route:string} | {ok:false, reason:string}} */
export function parseProviderUrl(text) {
  let u;
  try { u = new URL(String(text).trim()); } catch { return { ok: false, reason: 'Paste a full URL, for example https://github.com/acme/mobile/pull/12' }; }
  if (u.protocol !== 'https:') return { ok: false, reason: 'Only https links are accepted' };
  const provider = HOSTS[u.hostname.replace(/^www\./, '')];
  if (!provider) return { ok: false, reason: `${u.hostname} is not a connected provider (github.com, gitlab.com, bitbucket.org)` };
  const m = u.pathname.match(PATHS[provider]);
  if (!m || m[1].split('/').length + 3 > 8) return { ok: false, reason: 'This does not look like a pull request or merge request URL' };
  const number = Number(m[3]);
  return { ok: true, provider, owner: m[1], repo: m[2], number, route: `/r/${provider}/${m[1]}/${m[2]}/pull/${number}` };
}
