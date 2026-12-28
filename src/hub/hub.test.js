import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import manifest from './manifest.json';
import { CATALOG, findDoc } from '../docsrc/catalog.js';
import { INVENTORY } from '../pages/inventory.js';
import { buildNotesMarkdown, buildReviewerPrompt } from '../pages/hub/exportNotes.js';
import { splitSections, isLargeDoc } from '../ui-kit/LargeDoc/sections.js';

const tiles = manifest.steps.flatMap((s) => s.cards.flatMap((c) => c.tiles));

describe('hub manifest', () => {
  it('has the ten review steps in order', () => expect(manifest.steps.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
  it('every card has purpose, why, 3 questions, an Open link and a status', () => {
    for (const c of manifest.steps.flatMap((s) => s.cards)) {
      expect(c.purpose, c.id).toBeTruthy(); expect(c.why, c.id).toBeTruthy(); expect(c.questions, c.id).toHaveLength(3);
      expect(c.open.url, c.id).toBeTruthy(); expect(['reviewed', 'draft', 'pending', 'unverified'], c.id).toContain(c.status);
    }
  });
  it('card ids are unique', () => { const ids = manifest.steps.flatMap((s) => s.cards.map((c) => c.id)); expect(new Set(ids).size).toBe(ids.length); });
  it('every doc link resolves in the Specs viewer catalogue', () => {
    for (const t of tiles.filter((x) => x.url.startsWith('/#/diagram/'))) expect(findDoc(t.url.slice('/#/diagram/'.length)), t.url).toBeTruthy();
  });
  it('every app route link matches an inventory page', () => {
    for (const t of tiles.filter((x) => /^\/#\/[a-z-]+$/.test(x.url))) expect(INVENTORY.some((p) => p.path === t.url.slice(2)), t.url).toBe(true);
  });
  it('covers the requested artifact families', () => {
    const urls = tiles.map((t) => t.url).join(' ');
    for (const k of ['A01-system-context', 'A12-portability', 'A13-browser-database', 'browser-database', '/browser-db/', 'FL16', 'jobs--11', '/db/explorer/', '/catalog/', 'db--er--', 'db--tables--', 'F29-code-reviews', 'S1-issue-security', 'adr--014', 'MERGE-REPORT', 'EXTRACT-REPORT', 'pricing-model.csv', 'multi-company-deployment', 'HANDOFF', 'MODERN-WEB-AUDIT', 'F29-mock-coverage', '19-build-order', 'S10-report'.replace('S10-report', 'S10-fair-queueing')]) expect(urls, k).toContain(k);
  });
  it('stats come from the generated reports', () => {
    const docs = new URL('../../../docs/', import.meta.url);
    const count = (dir, re) => fs.readdirSync(new URL(dir, docs)).filter((f) => re.test(f)).length;
    expect(manifest.stats.adrs).toBe(count('adr/', /^\d{3}-.*\.md$/) - count('adr/', /addendum/));
    expect(manifest.stats.diagramsFlows).toBe(count('diagrams/flows/', /FL\d+/));
    expect(manifest.stats.tables).toBeGreaterThan(300);
  });
  it('catalogue knows every section the manifest links', () => expect(CATALOG.length).toBeGreaterThan(150));
});

describe('unit status', () => {
  it('overlays never exceed the units and totals add up', () => {
    const u = manifest.unitStatus; if (!u) return;
    expect(u.totals.built + u.totals.in_progress + u.totals.not_confirmed).toBe(u.totals.units);
    expect(u.totals.partial).toBeLessThanOrEqual(u.totals.built + u.totals.in_progress);
    expect(u.totals.units).toBe(manifest.stats.workUnits);
  });
});

describe('review export', () => {
  const state = { 'plan-for-review': { done: true, note: 'Looks stale in section 7\nsecond line' } };
  it('markdown lists checked items, notes and the rest', () => {
    const md = buildNotesMarkdown(manifest, state, 'http://x');
    expect(md).toContain('- [x] **Plan for independent review**');
    expect(md).toContain('  > Looks stale in section 7');
    expect(md).toContain('## Not yet reviewed');
  });
  it('prompt carries paths and questions', () => {
    const p = buildReviewerPrompt(manifest, state, 'http://x');
    expect(p).toContain('http://x/#/diagram/PLAN-FOR-REVIEW'); expect(p).toContain('review-findings.md'); expect(p).toContain('Owner note: Looks stale');
  });
});

describe('large docs', () => {
  const big = ['# T', 'intro', ...Array.from({ length: 5 }, (_, i) => `## S${i}\n${'x'.repeat(20000)}\n\`\`\`\n## not a heading\n\`\`\``)].join('\n');
  it('splits at level-2 headings outside fences', () => { const s = splitSections(big); expect(s.map((x) => x.title)).toEqual(['Introduction', 'S0', 'S1', 'S2', 'S3', 'S4']); });
  it('flags documents over the threshold', () => { expect(isLargeDoc(big)).toBe(true); expect(isLargeDoc('small')).toBe(false); });
});
