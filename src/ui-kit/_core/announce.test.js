// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { announce, fill } from './announce.js';

describe('announce', () => {
  it('fills placeholders', () => expect(fill('{a} to {b}', { a: 1, b: 'x' })).toBe('1 to x'));
  it('uses one polite region per host and delays the text', () => {
    vi.useFakeTimers();
    const host = document.createElement('div');
    announce('first', host);
    announce('second', host);
    const regions = host.querySelectorAll('[data-dq-live]');
    expect(regions).toHaveLength(1);
    expect(regions[0].getAttribute('role')).toBe('status');
    expect(regions[0].textContent).toBe('');
    vi.advanceTimersByTime(600);
    expect(regions[0].textContent).toBe('second');
    vi.useRealTimers();
  });
});
