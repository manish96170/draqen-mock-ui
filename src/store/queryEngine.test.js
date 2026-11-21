import { describe, it, expect } from 'vitest';
import { runQuery } from './queryEngine.js';
import { generateSeed } from '../data/seed/index.js';

const seed = generateSeed({ issueCount: 300 });
const meta = { statuses: Object.fromEntries(seed.statuses.map((s) => [s.id, { name: s.name, order: s.order, category: s.category }])) };

describe('queryEngine', () => {
  it('filters by team and priority', () => {
    const r = runQuery(seed.issues, { teamId: 't-eng', filter: { op: 'and', children: [{ field: 'priority', op: 'in', value: ['1'] }] } }, meta);
    for (const row of r.rows) expect(seed.issues.find((i) => i.id === row.id).priority).toBe(1);
  });
  it('groups with headers and honours collapse', () => {
    const r = runQuery(seed.issues, { teamId: 't-eng', groupBy: 'status' }, meta);
    const heads = r.rows.filter((x) => x.k === 'g');
    expect(heads.length).toBeGreaterThan(2);
    const c = runQuery(seed.issues, { teamId: 't-eng', groupBy: 'status', collapsed: [heads[0].key] }, meta);
    expect(c.rows.length).toBe(r.rows.length - heads[0].count);
  });
  it('sorts by priority asc (urgent first)', () => {
    const r = runQuery(seed.issues, { sort: { field: 'priority', dir: 'asc' } }, meta);
    expect(seed.issues.find((i) => i.id === r.rows[0].id).priority).toBe(1);
  });
  it('generates deterministic seed', () => expect(generateSeed({ issueCount: 50 }).issues[7].title).toBe(generateSeed({ issueCount: 50 }).issues[7].title));
});
