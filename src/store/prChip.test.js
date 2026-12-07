import { describe, it, expect } from 'vitest';
import { prChipOf, prChipMap, showPrChip, visibleLinks, canSeeRepo, prChipLabel } from './prChip.js';
import REVIEWS from '../data/seeds/reviews.js';

const repos = [{ id: 'a' }, { id: 'p', access: ['m-1'] }];
const pr = (state, repoId = 'a', issueKey = 'X-1') => ({ state, repoId, issueKey });

describe('PR chip', () => {
  it('counts open plus merged only; draft and closed are excluded', () => {
    expect(prChipOf([pr('open'), pr('merged'), pr('draft'), pr('closed')], repos, 'm-2')).toEqual({ count: 2, hidden: false });
  });
  it('is omitted at zero', () => {
    expect(showPrChip(prChipOf([pr('draft'), pr('closed')], repos, 'm-2'))).toBe(false);
    expect(showPrChip(prChipOf([], repos, 'm-2'))).toBe(false);
    expect(showPrChip(prChipOf([pr('open')], repos, 'm-2'))).toBe(true);
  });
  it('is hidden when any linked repository (even a draft one) is out of reach', () => {
    const linked = [pr('open'), pr('draft', 'p')];
    expect(prChipOf(linked, repos, 'm-2')).toEqual({ count: 0, hidden: true });
    expect(showPrChip(prChipOf(linked, repos, 'm-2'))).toBe(false);
    expect(prChipOf(linked, repos, 'm-1')).toEqual({ count: 1, hidden: false });
  });
  it('treats viewers without a member id (customers, guests) as having no access to private repositories', () => {
    expect(canSeeRepo(repos[1], null)).toBe(false);
    expect(canSeeRepo(repos[0], null)).toBe(true);
  });
  it('filters links of unreachable repositories out of the panel', () => {
    expect(visibleLinks([pr('open'), pr('open', 'p')], repos, 'm-2')).toHaveLength(1);
  });
  it('has the accessible name N linked pull requests', () => { expect(prChipLabel(3)).toBe('3 linked pull requests'); });
  it('seed: ENG-1 links a private repository, so the chip shows for its members and is hidden for others', () => {
    const map = (m) => prChipMap(REVIEWS.prs, REVIEWS.repos, m);
    expect(map('m-1').get('ENG-1')).toEqual({ count: 2, hidden: false });
    expect(map('m-2').get('ENG-1').hidden).toBe(true);
    expect(map('m-2').get('ENG-3')).toEqual({ count: 1, hidden: false });
    expect(map('m-2').get('ENG-9')).toEqual({ count: 0, hidden: false });
    expect(showPrChip(map('m-2').get('ENG-21'))).toBe(false);
  });
});
