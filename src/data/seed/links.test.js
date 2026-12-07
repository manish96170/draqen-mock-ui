import { describe, it, expect } from 'vitest';
import { generateSeed } from './index.js';
import { planned } from '../../store/cycleMembership.js';

const seed = generateSeed({ seed: 42, issueCount: 300 });
const byId = new Map(seed.issues.map((i) => [i.id, i]));
describe('seeded links', () => {
  it('is deterministic', () => {
    const again = generateSeed({ seed: 42, issueCount: 300 });
    expect(again.issues.map((i) => [i.relations, i.cycleAddedAt, i.closedOrigin])).toEqual(seed.issues.map((i) => [i.relations, i.cycleAddedAt, i.closedOrigin]));
  });
  it('relations exist on both sides with the inverse type and never point at the issue itself', () => {
    const inverse = { blocks: 'blocked_by', blocked_by: 'blocks', relates: 'relates', duplicate: 'duplicated_by', duplicated_by: 'duplicate' };
    let count = 0;
    for (const i of seed.issues) for (const r of i.relations || []) {
      count += 1;
      expect(r.id).not.toBe(i.id);
      expect(byId.get(r.id).relations.some((x) => x.id === i.id && x.type === inverse[r.type])).toBe(true);
    }
    expect(count).toBeGreaterThan(40);
  });
  it('cycle membership has both planned and added later issues across the seeded cycles', () => {
    const starts = Object.fromEntries(seed.cycles.map((c) => [c.id, Date.parse(c.startsAt)]));
    const verdicts = seed.issues.filter((i) => i.cycleId).map((i) => planned(Date.parse(i.cycleAddedAt), starts[i.cycleId]));
    expect(verdicts.some(Boolean)).toBe(true);
    expect(verdicts.some((v) => !v)).toBe(true);
  });
  it('closedOrigin only on closed issues, with some auto-closed', () => {
    const closed = seed.issues.filter((i) => i.closedOrigin);
    expect(closed.every((i) => ['completed', 'canceled'].includes(i.statusCategory))).toBe(true);
    expect(closed.some((i) => i.closedOrigin === 'auto_close')).toBe(true);
  });
});
