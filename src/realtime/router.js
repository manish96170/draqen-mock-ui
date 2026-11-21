import { transportFor } from './policy.js';

/**
 * Picks the transport per (channel, scope) from the config; one push connection for all push scopes, one batched poll request for all poll scopes.
 * Repeated push failures open a circuit breaker: push scopes fall back to polling and push is retried (half-open) with exponential backoff.
 */
export class TransportRouter {
  constructor({ poll, push, election = { isLeader: () => true, onChange: () => {} }, relay = null, setT = (f, ms) => setTimeout(f, ms), clearT = (t) => clearTimeout(t), threshold = 3, retryMs = 15000 }) {
    Object.assign(this, { poll, push, election, relay, setT, clearT, threshold, retryMs, handlers: new Map(), unsubs: new Map(), seen: new Set(), failures: 0, circuit: 'closed', retries: 0, online: true, listeners: new Set(), remote: null,
      metrics: { fallbacks: 0, events: { push: 0, poll: 0 }, latencyMs: { push: 0, poll: 0 } } });
    const sink = { event: (e, via) => this.deliver(e, via, true), close: () => this.pushFailed() };
    poll.on(sink); push.on(sink);
    election.onChange(() => this.reconcile());
    relay?.onMessage((m) => { if (m.t === 'ev') this.deliver(m.e, m.via, false); else if (m.t === 'status') { this.remote = m.s; this.emit(); } });
  }
  start(config) { this.config = config; this.started = true; this.reconcile(); }
  setConfig(config) { this.config = config; this.started && this.reconcile(); }
  stop() { this.started = false; this.poll.stop(); this.push.stop(); this.clearT(this.retryTimer); this.unsubs.forEach((u) => u()); this.unsubs.clear(); this.emit(); }
  subscribe(channel, scope, fn) {
    const k = `${channel}|${scope}`;
    (this.handlers.get(k) || this.handlers.set(k, new Set()).get(k)).add(fn);
    this.started && this.reconcile();
    return () => { const s = this.handlers.get(k); s?.delete(fn); if (!s?.size) this.handlers.delete(k); this.started && this.reconcile(); };
  }
  setVisible(v) { this.poll.setVisible?.(v); this.emit(); }
  setOnline(v) { this.online = v; this.poll.setOnline?.(v); if (!v) this.push.stop(); this.reconcile(); }
  retryNow() { if (this.circuit === 'closed') return; this.clearT(this.retryTimer); this.retryTimer = null; this.circuit = 'half'; this.failures = this.threshold - 1; this.retries = 0; this.tryPush(); }
  onStatus(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  plan(k) {
    const [channel, scope] = k.split('|');
    const want = transportFor(this.config, channel, scope);
    const down = this.circuit === 'open' || (!this.push.open && this.failures > 0);
    return want === 'push' && down && this.config.fallback_to_poll !== false ? 'poll' : want;
  }
  /** Apply the config to the transports; followers (non-leader tabs) hold no connection. */
  reconcile() {
    this.unsubs.forEach((u) => u());
    this.unsubs.clear();
    const leader = this.election.isLeader();
    const keys = [...this.handlers.keys()].map((k) => [k, this.plan(k)]);
    const needPush = keys.some(([, p]) => p === 'push');
    if (!leader || !this.online) { this.poll.stop(); this.push.stop(); return this.emit(); }
    for (const [k, p] of keys) { const [c, s] = k.split('|'); this.unsubs.set(k, (p === 'push' ? this.push : this.poll).subscribe(c, s)); }
    if (needPush && !this.push.open && this.circuit !== 'open' && !this.retryTimer) this.tryPush();
    if (!needPush) this.push.stop();
    this.poll.start(this.config);
    this.emit();
  }
  tryPush() {
    try { this.push.start(this.config); this.failures = 0; if (this.circuit !== 'closed') { this.circuit = 'closed'; this.retries = 0; } this.reconcile(); } catch { this.pushFailed(); }
  }
  pushFailed() {
    this.failures++;
    this.clearT(this.retryTimer);
    if (this.circuit === 'closed' && this.failures < this.threshold) { this.retryTimer = this.setT(() => { this.retryTimer = null; this.tryPush(); }, 1000 * this.failures); return this.reconcile(); }
    if (this.circuit === 'closed') this.metrics.fallbacks++;
    this.circuit = 'open';
    this.retryTimer = this.setT(() => { this.retryTimer = null; this.circuit = 'half'; this.failures = this.threshold - 1; this.tryPush(); }, this.retryMs * 2 ** Math.min(this.retries++, 4));
    this.reconcile();
  }
  deliver(e, via, own) {
    if (this.seen.has(e.seq)) return;
    this.seen.add(e.seq);
    if (this.seen.size > 500) this.seen.delete(this.seen.values().next().value);
    if (own) { this.relay?.post({ t: 'ev', e, via }); this.metrics.events[via]++; this.metrics.latencyMs[via] = Math.round(Date.now() - e.ts); }
    this.handlers.get(`${e.channel}|${e.scope}`)?.forEach((fn) => fn(e));
  }
  status() {
    const leader = this.election.isLeader();
    if (!this.online) return { state: 'offline' };
    if (!leader) return { ...(this.remote || { state: 'connecting' }), leader: false };
    const polls = [...this.handlers.keys()].some((k) => this.plan(k) === 'poll');
    const live = this.push.open;
    const intervalS = Math.round(this.poll.delayMs?.(false) / 1000) || 0;
    const mode = this.config?.workspace_default.mode;
    const state = live && !polls ? 'live' : live ? 'live' : polls || mode === 'poll' || this.circuit === 'open' ? 'polling' : 'connecting';
    const hint = this.poll.hintS || 0;
    const limit = hint > (this.config?.workspace_default.poll_interval_s || 0) ? 'load_hint' : this.config?.workspace_default.interval_limit;
    return { state, limit, intervalS, fallback: this.circuit === 'open', mixed: live && polls, circuit: this.circuit, leader, hidden: !!this.poll.hidden };
  }
  emit() {
    const s = this.status();
    const key = JSON.stringify(s);
    if (key === this.lastKey) return;
    this.lastKey = key;
    if (this.election.isLeader()) this.relay?.post({ t: 'status', s });
    this.listeners.forEach((f) => f(s));
  }
}
