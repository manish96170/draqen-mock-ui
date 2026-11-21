/** Simulated server: change log (`GET /v1/sync?since=`) and stream; shared across tabs through BroadcastChannel so a second tab sees the same "server". */
const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('draqen-rt-server') : null;
const log = [];
const sockets = new Set();
let n = 0;
export const server = { broken: false, pollHintS: 0, pollRequests: 0 };

const ingest = (e) => {
  if (log.some((x) => x.seq === e.seq)) return;
  log.push(e);
  if (log.length > 200) log.shift();
  sockets.forEach((s) => s.onEvent(e));
};
if (bc) bc.onmessage = (m) => ingest(m.data);

export function publish(ev) {
  const e = { ...ev, ts: Date.now(), seq: Date.now() * 100 + (n++ % 100) };
  ingest(e);
  bc?.postMessage(e);
  return e;
}
export function connect(onEvent, onClose) {
  if (server.broken) throw new Error('socket blocked');
  const s = { onEvent, onClose };
  sockets.add(s);
  return () => sockets.delete(s);
}
export function setBroken(b) {
  server.broken = b;
  if (b) { const all = [...sockets]; sockets.clear(); all.forEach((s) => s.onClose()); }
}
export function since(cursor) {
  server.pollRequests++;
  return { events: log.filter((e) => e.seq > cursor), cursor: log.at(-1)?.seq ?? cursor, pollIntervalHint: server.pollHintS };
}
export const head = () => log.at(-1)?.seq ?? Date.now() * 100;
