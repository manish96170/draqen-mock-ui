import { describe, it, expect } from 'vitest';
import { generateSeed } from './index.js';

describe('triage seed fields', () => {
  const a = generateSeed({ seed: 42, issueCount: 300 }).issues;
  it('is deterministic and does not move the other seed fields', () => {
    const b = generateSeed({ seed: 42, issueCount: 300 }).issues;
    expect(b.map((i) => [i.triageEnteredAt, i.triagedAt])).toEqual(a.map((i) => [i.triageEnteredAt, i.triagedAt]));
    expect(a[0]).toMatchObject({ id: 'iss-1', key: 'ENG-1' });
  });
  it('keeps the latest episode only, with triaged after entered', () => {
    const done = a.filter((i) => i.triagedAt);
    expect(done.length).toBeGreaterThan(50);
    for (const i of done) expect(Date.parse(i.triagedAt)).toBeGreaterThanOrEqual(Date.parse(i.triageEnteredAt));
  });
  it('issues in a triage status are pending; others have both or neither', () => {
    for (const i of a) {
      if (i.statusCategory === 'triage') expect([!!i.triageEnteredAt, i.triagedAt]).toEqual([true, null]);
      else expect(!!i.triageEnteredAt).toBe(!!i.triagedAt);
    }
    expect(a.some((i) => i.statusCategory === 'triage')).toBe(true);
  });
});
