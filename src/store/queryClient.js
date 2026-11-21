import { runQuery } from './queryEngine.js';

/** Talks to the query Web Worker; falls back to a synchronous engine when Workers are unavailable. */
class QueryClient {
  constructor() { this.seq = 0; this.pending = new Map(); this.worker = null; this.local = []; }

  start() {
    if (this.worker || typeof Worker === 'undefined') return;
    this.worker = new Worker(new URL('./query.worker.js', import.meta.url), { type: 'module' });
    this.worker.onmessage = ({ data }) => { const p = this.pending.get(data.reqId); if (p) { this.pending.delete(data.reqId); p(data); } };
  }

  init(issues) { this.local = issues; this.start(); this.worker?.postMessage({ type: 'init', issues }); }
  upsert(issues) {
    for (const i of issues) { const n = this.local.findIndex((x) => x.id === i.id); if (n < 0) this.local.push(i); else this.local[n] = i; }
    this.worker?.postMessage({ type: 'upsert', issues });
  }
  remove(ids) { this.local = this.local.filter((i) => !ids.includes(i.id)); this.worker?.postMessage({ type: 'remove', ids }); }

  /** @returns {Promise<{rows:any[], total:number, ms:number}>} */
  query(query, meta) {
    if (!this.worker) return Promise.resolve({ ...runQuery(this.local, query, meta), ms: 0 });
    const reqId = ++this.seq;
    return new Promise((res) => { this.pending.set(reqId, res); this.worker.postMessage({ type: 'query', reqId, query, meta }); });
  }
}

export const queryClient = new QueryClient();
