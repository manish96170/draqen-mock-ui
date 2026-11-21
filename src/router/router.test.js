import { describe, it, expect } from 'vitest';
import { matchRoute, resolve } from './index.jsx';

describe('router', () => {
  it('matches params', () => expect(matchRoute('/team/:key/issues', '/team/ENG/issues')).toEqual({ params: { key: 'ENG' } }));
  it('rejects other paths', () => expect(matchRoute('/inbox', '/inbox/x')).toBeNull());
  it('resolves first match', () => expect(resolve([{ path: '/a' }, { path: '/b' }], '/b').route.path).toBe('/b'));
});
