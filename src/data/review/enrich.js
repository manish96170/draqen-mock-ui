import { NOW, iso } from '../prng.js';

/** F29 metadata layered on the base PR rows (kept apart so prs.js stays a plain table). Deterministic: everything is keyed by PR id. */
export const PROVIDER_LABELS = ['bug', 'feature', 'tech-debt', 'perf', 'security', 'ux', 'docs', 'customer', 'mobile', 'blocked', 'good first issue'];
const WHY = { Low: 'Documentation only, no runtime effect.', Typical: 'Application code with test coverage.', High: 'Touches money movement; tests cover the happy path only.', 'Very high': 'Cross-tenant data path and a generated client; no integration test.' };
const PREVIEWS = { 'pr-1': [{ url: 'https://pr-1.preview.acme.test', label: 'Storybook' }, { url: 'https://checkout-1.staging.acme.test', label: 'Staging' }] };
const GUIDE = { 'pr-1': 'ready', 'pr-2': 'stale', 'pr-3': 'ready', 'pr-18': 'none', 'pr-19': 'failed_quota', 'pr-5': 'none', 'pr-25': 'none' };
const PLATFORM = { team: 'platform-reviewers', members: 6, memberIds: ['m-1', 'm-2', 'm-3', 'm-4', 'm-5', 'm-6'] };
const TEAM = { 'pr-7': PLATFORM, 'pr-12': PLATFORM, 'pr-15': PLATFORM, 'pr-13': { team: 'all-engineering', members: 24, memberIds: PLATFORM.memberIds } };
const QUEUE = { 'pr-18': { state: 'queued', position: 2, since: iso(NOW - 3600e3) }, 'pr-8': { state: 'removed', reason: 'Checks failed on the merge group (unit)', at: iso(NOW - 7200e3) } };
const sha = (id) => [...id].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381).toString(16).padStart(7, '0').slice(0, 7);

export function enrich(prs) {
  const heads = new Map(prs.map((p) => [`${p.stack?.id}:${p.stack?.index}`, p.head]));
  return prs.map((p) => {
    const reporter = p.teamId === 't-eng' ? 'draqen' : 'ci-bot';
    const previews = PREVIEWS[p.id] || (p.preview ? [{ url: p.preview, label: 'Preview' }] : []);
    const stack = p.stack ? { ...p.stack, kind: p.stack.id === 'st-1' ? 'native' : 'inferred' } : null;
    return {
      ...p, sha: sha(p.id), previews, preview: previews[0]?.url || null, stack, base: stack && stack.index > 1 ? heads.get(`${stack.id}:${stack.index - 1}`) : p.base,
      risk: { ...p.risk, reporter, updatedAt: p.updatedAt, stale: p.id === 'pr-8', staleSha: p.id === 'pr-8' ? 'a1b2c3d' : null, overrides: p.id === 'pr-3',
        areas: p.risk.areas.map((a) => ({ ...a, explanation: WHY[a.level] })) },
      teamRequest: TEAM[p.id] || null, queue: QUEUE[p.id] || null,
      guide: { status: p.teamId === 't-eng' && p.repoId === 'rp-1' ? GUIDE[p.id] || 'ready' : 'none', model: 'claude-sonnet-5', at: p.updatedAt },
    };
  });
}
