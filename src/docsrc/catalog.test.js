import { describe, it, expect } from 'vitest';
import { buildCatalog, resolveDocLink, groupDocs, docId } from './catalog.js';

describe('docs catalog', () => {
  const rels = ['diagrams/A01-system-context.md', 'diagrams/flows/FL01-auth.md', 'diagrams/jobs/README.md', 'adr/001-database.md', 'REVIEW-PACK.md'];
  const c = buildCatalog(rels);
  it('groups by section and tab', () => {
    expect(c.map((d) => `${d.tab}:${d.section}`)).toEqual(['diagrams:Architecture', 'diagrams:Flows', 'diagrams:Jobs', 'specs:ADRs', 'specs:Guides']);
    expect(groupDocs(c).length).toBe(5);
  });
  it('ids are single path segments', () => expect(docId('diagrams/flows/FL01-auth.md')).toBe('diagrams--flows--FL01-auth'));
  it('titles read well', () => expect(c[0].title).toBe('A01 System context'));
  it('resolves relative links inside the catalog only', () => {
    expect(resolveDocLink('diagrams/flows/x.md', '../A01-system-context.md')?.id).toBe('diagrams--A01-system-context');
    expect(resolveDocLink('diagrams/x.md', 'https://a.b/c.md')).toBeNull();
  });
});
