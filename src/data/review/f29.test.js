import { describe, it, expect } from 'vitest';
import { PRS } from './prs.js';
import { parseAttrs, categorize } from '../../ui-kit/AttrRules/attrs.js';
import { DEFAULT_RULES } from '../../ui-kit/AttrRules/defaults.js';
import { parseProviderUrl } from '../../ui-kit/OpenByUrlDialog/parse.js';
import { nextRange } from '../../ui-kit/CommitFilter/index.jsx';
import { markFile } from '../../ui-kit/DiffViewer/structural.js';
import { mergeMessage } from '../../ui-kit/StackBar/index.jsx';
import { sortAreas } from '../../ui-kit/RiskScore/index.jsx';
import { SNOOZE_OPTIONS, wakeText } from '../../ui-kit/SnoozeMenu/index.jsx';
import { inTab, badgeCount, teamRequestOf } from '../../store/reviewQueries.js';
import { reviewHidden } from '../../pages/inbox/model.js';
import { groupPrs } from '../../pages/reviews/reviewList.js';

describe('.gitattributes categories (RULE-22..25)', () => {
  const rules = (t) => parseAttrs(t);
  it('uses heuristics without rules and rule lines with precedence', () => {
    const none = rules('');
    expect(categorize('src/a.test.ts', none)).toBe('test');
    expect(categorize('package-lock.json', none)).toBe('generated');
    expect(categorize('AGENTS.md', none)).toBe('agent_guidance');
    expect(categorize('README.md', none)).toBe('documentation');
    expect(categorize('src/i18n/locales/fr.json', none)).toBe('localization');
    expect(categorize('public/logo.svg', none)).toBe('assets');
    expect(categorize('src/a.ts', none)).toBe('implementation');
    expect(categorize('src/gen/x.ts', rules(DEFAULT_RULES))).toBe('generated');
  });
  it('later lines win, -attr unsets, review-implementation forces, unknown attributes are ignored', () => {
    expect(categorize('docs/a.md', rules('docs/** review-test\ndocs/a.md review-generated'))).toBe('generated');
    expect(categorize('x.test.ts', rules('*.test.ts -review-test'))).toBe('implementation');
    expect(categorize('x.test.ts', rules('*.test.ts review-implementation'))).toBe('implementation');
    expect(rules('a.ts text eol=lf binary').rules[0].attrs).toEqual({});
    expect(rules('src/** linguist-generated review-test').rules.length).toBe(1);
    expect(categorize('src/a.ts', rules('src/** linguist-generated review-test'))).toBe('generated');
    expect(categorize('src/x.go', rules('/src/*.go review-test'))).toBe('test');
    expect(categorize('lib/src/x.go', rules('/src/*.go review-test'))).toBe('implementation');
  });
  it('reports lines without attributes', () => { expect(parseAttrs('lonely').errors).toHaveLength(1); });
});

describe('open by URL (RULE-44)', () => {
  it('maps the three providers to /r/{provider}/{owner}/{repo}/pull/{n}', () => {
    expect(parseProviderUrl('https://github.com/acme/mobile/pull/12/files')).toMatchObject({ ok: true, route: '/r/github/acme/mobile/pull/12' });
    expect(parseProviderUrl('https://gitlab.com/acme/sub/checkout/-/merge_requests/9')).toMatchObject({ ok: true, provider: 'gitlab', owner: 'acme/sub', repo: 'checkout', number: 9 });
    expect(parseProviderUrl('https://bitbucket.org/acme/erp/pull-requests/3')).toMatchObject({ ok: true, route: '/r/bitbucket/acme/erp/pull/3' });
  });
  it('rejects unknown hosts, http and non-PR paths', () => {
    expect(parseProviderUrl('https://example.com/a/b/pull/1').ok).toBe(false);
    expect(parseProviderUrl('http://github.com/a/b/pull/1').ok).toBe(false);
    expect(parseProviderUrl('https://github.com/a/b/issues/1').ok).toBe(false);
  });
});

describe('review pieces', () => {
  it('commit filter keeps one commit or a contiguous range', () => {
    expect(nextRange(null, 2)).toEqual({ from: 2, to: 2 });
    expect(nextRange({ from: 2, to: 2 }, 3)).toEqual({ from: 2, to: 3 });
    expect(nextRange({ from: 2, to: 3 }, 0)).toEqual({ from: 0, to: 0 });
    expect(nextRange({ from: 2, to: 3 }, 3)).toEqual({ from: 2, to: 2 });
    expect(nextRange({ from: 2, to: 2 }, 2)).toBeNull();
  });
  it('structural highlighting marks only the changed words', () => {
    const file = { hunks: [{ rows: [{ t: '-', s: 'const total = a + b;' }, { t: '+', s: 'const total = a - b;' }] }] };
    const m = markFile(file);
    const [del, add] = file.hunks[0].rows;
    expect(m.get(del).map(([a, b]) => del.s.slice(a, b))).toEqual(['+']);
    expect(m.get(add).map(([a, b]) => add.s.slice(a, b))).toEqual(['-']);
  });
  it('stack messages say what a merge affects', () => {
    expect(mergeMessage({ kind: 'native', index: 3, total: 3 })).toMatch(/also merges 2 below/);
    expect(mergeMessage({ kind: 'inferred', index: 2, total: 2, baseIsDefault: false })).toMatch(/only this pull request.*not the default/);
  });
  it('risk areas sort by level, ties keep order', () => {
    expect(sortAreas([{ area: 'a', level: 'Low' }, { area: 'b', level: 'High' }, { area: 'c', level: 'High' }]).map((a) => a.area)).toEqual(['b', 'c', 'a']);
  });
  it('snooze options and wake text', () => {
    const now = Date.parse('2026-11-18T10:00:00Z');
    expect(SNOOZE_OPTIONS.map((o) => o.id)).toEqual(['1h', '4h', 'tomorrow', 'week', 'comment', 'rereview']);
    expect(wakeText(SNOOZE_OPTIONS[1].make(now))).toBe('Wakes 2026-11-18 14:00 UTC');
    expect(wakeText({ kind: 'comment' })).toMatch(/next comment/);
  });
  it('seed has native and inferred stacks, a queued and a removed PR, a stale risk score and team requests', () => {
    expect(new Set(PRS.filter((p) => p.stack).map((p) => p.stack.kind))).toEqual(new Set(['native', 'inferred']));
    expect(PRS.map((p) => p.queue?.state).filter(Boolean).sort()).toEqual(['queued', 'removed']);
    expect(PRS.some((p) => p.risk.stale)).toBe(true);
    expect(PRS.some((p) => p.teamRequest?.members > 10)).toBe(true);
    expect(PRS.filter((p) => p.stack?.index > 1).every((p) => p.base !== 'main')).toBe(true);
  });
});

describe('to-review list and badge (RULE-11, 16, 21)', () => {
  const me = 'm-2';
  it('counts direct requests, team requests of teams with 10 or fewer people only when switched on', () => {
    const open = PRS.filter((p) => p.state === 'open');
    const direct = open.filter((p) => inTab(p, 'review', me, { teamList: false }));
    const withTeam = open.filter((p) => inTab(p, 'review', me, { teamList: true }));
    expect(withTeam.length).toBeGreaterThan(direct.length);
    expect(withTeam.every((p) => !p.teamRequest || p.teamRequest.members <= 10 || direct.includes(p))).toBe(true);
    expect(PRS.filter((p) => p.teamRequest?.members > 10).every((p) => !teamRequestOf(p, me))).toBe(true);
    const never = () => false;
    expect(badgeCount(PRS, me, { teamList: true, teamBadge: false }, never)).toBe(badgeCount(PRS, me, { teamList: false, teamBadge: false }, never));
    expect(badgeCount(PRS, me, { teamList: true, teamBadge: true }, never)).toBeGreaterThan(badgeCount(PRS, me, { teamList: true, teamBadge: false }, never));
  });
  it('snoozed PRs leave the badge', () => {
    const first = PRS.find((p) => p.state === 'open' && p.reviewers.some((r) => r.id === me && r.state === 'pending'));
    const base = badgeCount(PRS, me, {}, () => false);
    expect(badgeCount(PRS, me, {}, (p) => p.id === first.id)).toBe(base - 1);
  });
  it('groups with a sub-group and pins to the bottom', () => {
    const ctx = { issueOf: () => null, people: {}, teams: [], repos: [{ id: 'rp-1', name: 'x' }] };
    const g = groupPrs(PRS, 'status', ctx, 'repo', ['status:open']);
    expect(g.at(-1).key).toBe('status:open');
    expect(g[0].children.reduce((a, c) => a + c.prs.length, 0)).toBe(g[0].prs.length);
  });
});

describe('inbox review types (RULE-45)', () => {
  const p = { notifComments: 'all', notifReviewRequests: true, notifTeamRequests: true, notifChecks: true };
  it('applies the personal switches', () => {
    expect(reviewHidden({ type: 'review_activity', bot: true }, { ...p, notifComments: 'exclude_bots' })).toBe(true);
    expect(reviewHidden({ type: 'review_activity' }, { ...p, notifComments: 'exclude_bots' })).toBe(false);
    expect(reviewHidden({ type: 'review_activity' }, { ...p, notifComments: 'none' })).toBe(true);
    expect(reviewHidden({ type: 'review_request', team: true }, { ...p, notifTeamRequests: false })).toBe(true);
    expect(reviewHidden({ type: 'review_checks' }, { ...p, notifChecks: false })).toBe(true);
    expect(reviewHidden({ type: 'mention' }, { ...p, notifChecks: false })).toBe(false);
  });
});
