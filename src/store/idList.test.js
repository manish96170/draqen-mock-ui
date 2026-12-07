import { describe, it, expect } from 'vitest';
import { splitIds, parseSegment, routeFor, resolveIds, MAX_IDS } from './idList.js';

describe('splitIds', () => {
  it('splits on commas and whitespace', () => { expect(splitIds('ENG-1, ENG-2\nOPS-3  ,,ENG-4')).toEqual(['ENG-1', 'ENG-2', 'OPS-3', 'ENG-4']); });
  it('nothing typed gives nothing', () => { expect(splitIds('  , ')).toEqual([]); });
});
describe('parseSegment', () => {
  it('a single identifier without a comma is the ordinary issue page', () => { expect(parseSegment('eng-1')).toEqual({ single: 'ENG-1', ids: ['ENG-1'] }); });
  it('a trailing comma makes it a list', () => { expect(parseSegment('ENG-1,')).toEqual({ ids: ['ENG-1'] }); });
  it('de-duplicates keeping the first position and folds case', () => { expect(parseSegment('ENG-2,ENG-1,eng-2,ENG-3').ids).toEqual(['ENG-2', 'ENG-1', 'ENG-3']); });
  it('the limit counts distinct identifiers: 100 is fine, 101 is too many', () => {
    const mk = (n) => Array.from({ length: n }, (_, i) => `ENG-${i + 1}`).join(',');
    expect(parseSegment(mk(MAX_IDS)).ids).toHaveLength(100);
    expect(parseSegment(mk(MAX_IDS + 1))).toEqual({ tooMany: true, count: 101, ids: [] });
    expect(parseSegment(`${mk(MAX_IDS)},ENG-1,ENG-2`).ids).toHaveLength(100);
  });
});
describe('routeFor', () => {
  it('one id opens the issue, several open the list, spaces work', () => {
    expect(routeFor('ENG-1')).toEqual({ to: '/issue/ENG-1' });
    expect(routeFor('ENG-1 ENG-2,ops-3')).toEqual({ to: '/issues/ENG-1,ENG-2,OPS-3' });
    expect(routeFor('  ')).toBeNull();
    expect(routeFor(Array.from({ length: 101 }, (_, i) => `A-${i}`).join(' '))).toEqual({ error: 'too_many', count: 101 });
  });
});
describe('resolveIds', () => {
  const issues = [{ id: 'iss-1', key: 'ENG-1' }, { id: 'iss-2', key: 'ENG-2' }, { id: 'iss-3', key: 'OPS-1', archivedAt: '2026-01-01' }];
  it('keeps input order, omits unknown and archived silently, one row per issue', () => {
    expect(resolveIds(['ENG-2', 'NOPE-9', 'OPS-1', 'ENG-1', 'iss-2'], issues).map((i) => i.key)).toEqual(['ENG-2', 'ENG-1']);
  });
});
