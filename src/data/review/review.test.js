import { describe, it, expect } from 'vitest';
import { PRS } from './prs.js';
import { seedDiff } from './diffs.js';
import { resolveMode } from '../../store/useReviewMode.js';
import { buildRows, firstRowAt } from '../../ui-kit/DiffViewer/rows.js';
import { tokenize } from '../../ui-kit/DiffViewer/tokenize.js';
import { applyFilter, groupPrs } from '../../pages/reviews/reviewList.js';

const lines = (id) => seedDiff(PRS.find((p) => p.id === id)).files.reduce((a, f) => a + f.hunks.reduce((x, h) => x + h.rows.length, 0), 0);

describe('review seed', () => {
  it('has ~25 PRs over three providers and the required examples', () => {
    expect(PRS.length).toBeGreaterThanOrEqual(25);
    expect(new Set(PRS.map((p) => p.provider))).toEqual(new Set(['gitlab', 'github', 'bitbucket']));
    for (const s of ['draft', 'merged']) expect(PRS.some((p) => p.state === s)).toBe(true);
    expect(PRS.some((p) => p.review === 'changes')).toBe(true);
    expect(PRS.some((p) => p.stack)).toBe(true);
    expect(PRS.some((p) => p.risk.level === 'Very high')).toBe(true);
    expect(PRS.some((p) => p.checks.some((c) => c.state === 'failed'))).toBe(true);
  });
  it('generates diffs of about 200, 1.5k and 5k lines, deterministically', () => {
    expect(lines('pr-1')).toBeGreaterThan(150); expect(lines('pr-1')).toBeLessThan(260);
    expect(lines('pr-2')).toBeGreaterThan(1300); expect(lines('pr-2')).toBeLessThan(1800);
    expect(lines('pr-3')).toBeGreaterThan(4500); expect(lines('pr-3')).toBeLessThan(6000);
  });
});

describe('diff rows', () => {
  it('windows 5k-line diffs by binary search and puts thread slots after their line', () => {
    const d = seedDiff(PRS[2]);
    const f = d.files[0];
    const { rows, total } = buildRows(f, 'unified', { threads: d.threads.filter((t) => t.path === f.path) });
    expect(total).toBeGreaterThan(20000);
    const i = firstRowAt(rows, total / 2);
    expect(rows[i].top + rows[i].h).toBeGreaterThan(total / 2);
    const t = rows.findIndex((r) => r.kind === 'thread');
    if (t > 0) expect(rows[t - 1].r?.n ?? rows[t - 1].kind).toBe(rows[t].thread.line);
  });
  it('pairs deletions with additions in split mode', () => {
    const file = { hunks: [{ header: '@@', rows: [{ t: '-', o: 1, n: null, s: 'a' }, { t: '+', o: null, n: 1, s: 'b' }, { t: '+', o: null, n: 2, s: 'c' }] }] };
    expect(buildRows(file, 'split').rows.filter((r) => r.kind === 'pair').map((r) => [r.l?.s, r.r?.s])).toEqual([['a', 'b'], [undefined, 'c']]);
  });
  it('tokenizes keywords, strings, numbers and comments', () => {
    expect(tokenize("const a = 'x' + 12; // hi").filter((t) => t.c).map((t) => t.c)).toEqual(['kw', 'str', 'num', 'com']);
  });
});

describe('reviews.mode and list', () => {
  const cfg = { workspace: 'full', teams: { t1: 'list' }, projects: { p1: 'full_ai' } };
  it('resolves project over team over workspace and caps by plan', () => {
    expect(resolveMode(cfg, 't1', 'p1').source).toBe('project');
    expect(resolveMode(cfg, 't1', null)).toMatchObject({ mode: 'list', source: 'team' });
    expect(resolveMode(cfg, 't2', null).source).toBe('workspace');
    expect(resolveMode(cfg, 't2', null, false)).toMatchObject({ mode: 'list', capped: true });
  });
  it('filters and groups', () => {
    const ctx = { issueOf: () => null, people: {}, teams: [], repos: [] };
    expect(applyFilter(PRS, [{ field: 'status', op: 'in', value: ['merged'] }], ctx).every((p) => p.state === 'merged')).toBe(true);
    expect(groupPrs(PRS, 'status', ctx).reduce((a, g) => a + g.prs.length, 0)).toBe(PRS.length);
  });
});
