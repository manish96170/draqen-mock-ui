import { describe, it, expect } from 'vitest';
import { canSeeFacets } from './FacetedIssues.jsx';
import { PERSONAS } from '../personas/index.js';

describe('facet panel hosts (F07b 9.2)', () => {
  it('is offered to staff personas only', () => {
    expect(PERSONAS.filter((p) => canSeeFacets(p)).every((p) => p.kind === 'staff')).toBe(true);
    expect(canSeeFacets(PERSONAS.find((p) => p.id === 'guest'))).toBe(false);
    expect(canSeeFacets(PERSONAS.find((p) => p.id === 'customer_admin'))).toBe(false);
    expect(canSeeFacets(PERSONAS.find((p) => p.id === 'admin'))).toBe(true);
  });
});
