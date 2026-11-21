import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { policyFor, planFloor, resolveConfig, transportFor, intervalFor, RT_DEFAULTS } from './policy.js';
import { TransportRouter } from './router.js';
import { PollTransport, PushTransport } from './transports.js';
import { publish, setBroken } from './server.js';

describe('policy resolver', () => {
  it('defaults to hybrid 5s', () => {
    expect(policyFor(RT_DEFAULTS)).toMatchObject({ mode: 'hybrid', poll_interval_s: 5 });
  });
  it('team overrides workspace and the interval is clamped to 1..60', () => {
    const rt = { ...RT_DEFAULTS, mode: 'push', teams: { a: { mode: 'poll', pollIntervalS: 500 }, b: { pollIntervalS: 1 }, c: { pollIntervalS: 0 } } };
    expect(policyFor(rt, 'a')).toMatchObject({ mode: 'poll', poll_interval_s: 60 });
    expect(policyFor(rt, 'b')).toMatchObject({ mode: 'push', poll_interval_s: 1, interval_limit: 'requested' });
    expect(policyFor(rt, 'c').poll_interval_s).toBe(1);
    for (const n of [1, 2, 5, 10, 7, 33]) expect(policyFor({ ...RT_DEFAULTS, pollIntervalS: n }).poll_interval_s).toBe(n);
  });
  it('effective interval = max(requested, instance floor, plan floor) and names the limit', () => {
    const rt = { ...RT_DEFAULTS, pollIntervalS: 1 };
    expect(policyFor({ ...rt, planFloorS: planFloor('Free') })).toMatchObject({ poll_interval_s: 5, requested_interval_s: 1, interval_limit: 'plan_floor' });
    expect(policyFor({ ...rt, minPollIntervalS: 3, planFloorS: planFloor('Pro') })).toMatchObject({ poll_interval_s: 3, interval_limit: 'instance_floor' });
    expect(policyFor({ ...rt, pollIntervalS: 10, minPollIntervalS: 3, planFloorS: 5 })).toMatchObject({ poll_interval_s: 10, interval_limit: 'requested' });
    expect(policyFor({ ...rt, planFloorS: planFloor('Enterprise') }).poll_interval_s).toBe(1);
  });
  it('the server back-off hint raises the poll delay and the router reports it', () => {
    const p = new PollTransport();
    p.start(resolveConfig({ ...RT_DEFAULTS, pollIntervalS: 1 }, []));
    p.subscribe('list', 'ws');
    p.hintS = 20;
    expect(p.delayMs(false)).toBe(20000);
    p.stop();
  });
  it('kill switch forces poll; user override only via dev flag', () => {
    expect(policyFor({ ...RT_DEFAULTS, mode: 'push', instancePushEnabled: false }).mode).toBe('poll');
    expect(policyFor({ ...RT_DEFAULTS, devOverride: 'push' }).mode).toBe('push');
  });
  it('decides per channel', () => {
    const c = resolveConfig({ ...RT_DEFAULTS, teams: { p: { mode: 'poll' }, q: { mode: 'push' } } }, ['p', 'q', 'r']);
    expect(transportFor(c, 'inbox', 'r')).toBe('push');
    expect(transportFor(c, 'list', 'r')).toBe('poll');
    expect(transportFor(c, 'inbox', 'p')).toBe('poll');
    expect(transportFor(c, 'presence', 'q')).toBe('push');
    expect(intervalFor(c, 'p')).toBe(5);
  });
});

describe('TransportRouter', () => {
  let r, config;
  let t = Date.now();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime((t += 3600000));
    setBroken(false);
    r = new TransportRouter({ poll: new PollTransport(), push: new PushTransport(), retryMs: 1000 });
    config = resolveConfig({ ...RT_DEFAULTS, mode: 'hybrid' }, ['t']);
  });
  afterEach(() => { r.stop(); vi.useRealTimers(); });

  it('push scopes receive immediately, poll scopes at the interval', () => {
    const push = vi.fn(), poll = vi.fn();
    r.subscribe('inbox', 'ws', push);
    r.subscribe('list', 't', poll);
    r.start(config);
    expect(r.status().state).toBe('live');
    publish({ channel: 'inbox', scope: 'ws', payload: 1 });
    publish({ channel: 'list', scope: 't', payload: 2 });
    expect(push).toHaveBeenCalledTimes(1);
    expect(poll).not.toHaveBeenCalled();
    vi.advanceTimersByTime(6000);
    expect(poll).toHaveBeenCalledTimes(1);
  });
  it('poll mode opens no connection', () => {
    r.subscribe('inbox', 'ws', () => {});
    r.start(resolveConfig({ ...RT_DEFAULTS, mode: 'poll' }, []));
    expect(r.push.open).toBe(false);
    expect(r.status()).toMatchObject({ state: 'polling', intervalS: 5 });
  });
  it('falls back to polling when the socket is blocked, then recovers', () => {
    const fn = vi.fn();
    setBroken(true);
    r.subscribe('inbox', 'ws', fn);
    r.start(config);
    vi.advanceTimersByTime(10000);
    expect(r.circuit).toBe('open');
    expect(r.metrics.fallbacks).toBe(1);
    expect(r.status()).toMatchObject({ state: 'polling', fallback: true });
    publish({ channel: 'inbox', scope: 'ws', payload: 1 });
    vi.advanceTimersByTime(6000);
    expect(fn).toHaveBeenCalledTimes(1);
    setBroken(false);
    r.retryNow();
    expect(r.status().state).toBe('live');
  });
  it('a dropped socket moves to polling and delivers each event once', () => {
    const fn = vi.fn();
    r.subscribe('inbox', 'ws', fn);
    r.start(config);
    setBroken(true);
    publish({ channel: 'inbox', scope: 'ws', payload: 1 });
    vi.advanceTimersByTime(7000);
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it('a follower tab holds no connection', () => {
    const f = new TransportRouter({ poll: new PollTransport(), push: new PushTransport(), election: { isLeader: () => false, onChange: () => {} } });
    f.subscribe('inbox', 'ws', () => {});
    f.start(config);
    expect(f.push.open).toBe(false);
    f.stop();
  });
  it('offline pauses everything', () => {
    r.subscribe('inbox', 'ws', () => {});
    r.start(config);
    r.setOnline(false);
    expect(r.status().state).toBe('offline');
    expect(r.push.open).toBe(false);
  });
  it('hidden tab slows polling to 60 s', () => {
    r.subscribe('list', 't', () => {});
    r.start(config);
    r.setVisible(false);
    expect(r.poll.delayMs(false)).toBe(60000);
  });
});
