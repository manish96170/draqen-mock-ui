import { connect, since, head } from './server.js';
import { intervalFor } from './policy.js';

/**
 * RealtimeTransport: { start(config), subscribe(channel, scope) -> unsubscribe, stop(), status(), on({event, close}) }.
 * Both implementations feed the same sink; feature code never sees them.
 */
export class PollTransport {
  constructor({ setT = (f, ms) => setTimeout(f, ms), clearT = (t) => clearTimeout(t), now = Date.now, rand = Math.random } = {}) {
    Object.assign(this, { setT, clearT, now, rand, subs: new Map(), cursor: head(), failures: 0, hidden: false, online: true, sink: {}, requests: 0, running: false });
  }
  on(sink) { this.sink = sink; }
  start(config) { this.config = config; this.running = true; this.schedule(); }
  stop() { this.running = false; this.clearT(this.timer); this.timer = null; }
  status() { return { state: this.running ? 'polling' : 'stopped', failures: this.failures, requests: this.requests }; }
  subscribe(channel, scope) {
    const k = `${channel}|${scope}`;
    this.subs.set(k, (this.subs.get(k) || 0) + 1);
    this.running && this.schedule();
    return () => { const c = (this.subs.get(k) || 1) - 1; c ? this.subs.set(k, c) : this.subs.delete(k); };
  }
  setVisible(v) { this.hidden = !v; this.running && this.schedule(true); }
  setOnline(v) { this.online = v; this.running && this.schedule(true); }
  /** Smallest interval over the subscribed scopes, 60 s when hidden, doubled per failure (max 60 s), +-10% jitter. */
  delayMs(jitter = true) {
    if (!this.config) return 0;
    const scopes = [...this.subs.keys()].map((k) => k.split('|')[1]);
    const base = Math.min(...(scopes.length ? scopes : [null]).map((s) => intervalFor(this.config, s)), 60);
    const hint = this.hintS || 0;
    const s = this.hidden ? 60 : Math.min(60, Math.max(base, hint) * 2 ** Math.min(this.failures, 4));
    return s * 1000 * (jitter ? 0.9 + this.rand() * 0.2 : 1);
  }
  schedule(force = false) {
    if (this.timer && !force) return;
    this.clearT(this.timer);
    if (!this.running || !this.online || !this.subs.size) { this.timer = null; return; }
    this.timer = this.setT(() => this.tick(), this.delayMs());
  }
  /** One batched request for every subscribed scope. */
  async tick() {
    try {
      const r = since(this.cursor);
      this.requests++;
      this.failures = 0;
      this.hintS = r.pollIntervalHint;
      this.cursor = r.cursor;
      r.events.forEach((e) => this.subs.has(`${e.channel}|${e.scope}`) && this.sink.event?.(e, 'poll'));
    } catch { this.failures++; }
    this.timer = null;
    this.schedule();
  }
}

export class PushTransport {
  constructor() { this.open = false; this.subs = new Map(); this.sink = {}; this.closeFn = null; }
  on(sink) { this.sink = sink; }
  start(config) {
    this.config = config;
    this.closeFn = connect(
      (e) => this.subs.has(`${e.channel}|${e.scope}`) && this.sink.event?.(e, 'push'),
      () => { this.open = false; this.sink.close?.(); },
    );
    this.open = true;
  }
  stop() { this.closeFn?.(); this.closeFn = null; this.open = false; }
  status() { return { state: this.open ? 'live' : 'closed' }; }
  subscribe(channel, scope) {
    const k = `${channel}|${scope}`;
    this.subs.set(k, (this.subs.get(k) || 0) + 1);
    return () => { const c = (this.subs.get(k) || 1) - 1; c ? this.subs.set(k, c) : this.subs.delete(k); };
  }
}
