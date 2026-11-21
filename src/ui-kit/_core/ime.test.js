import { describe, it, expect } from 'vitest';
import { isComposing, isCommitEnter } from './ime.js';

describe('ime guards', () => {
  it('treats isComposing and keyCode 229 as composing', () => {
    expect(isComposing({ isComposing: true })).toBe(true);
    expect(isComposing({ nativeEvent: { isComposing: true } })).toBe(true);
    expect(isComposing({ key: 'Enter', keyCode: 229 })).toBe(true);
    expect(isComposing({ key: 'Enter', keyCode: 13 })).toBe(false);
  });
  it('commits only on a real Enter', () => {
    expect(isCommitEnter({ key: 'Enter', keyCode: 13 })).toBe(true);
    expect(isCommitEnter({ key: 'Enter', keyCode: 229 })).toBe(false);
    expect(isCommitEnter({ key: 'Enter', isComposing: true })).toBe(false);
    expect(isCommitEnter({ key: 'a' })).toBe(false);
  });
});
