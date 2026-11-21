/** Multi-tab leader election with Web Locks (one tab holds the connection / poll loop); followers get events and status over BroadcastChannel. */
export function createElection(name = 'draqen-rt-leader') {
  let leader = typeof navigator === 'undefined' || !navigator.locks;
  const subs = new Set();
  if (!leader) navigator.locks.request(name, () => { leader = true; subs.forEach((f) => f()); return new Promise(() => {}); });
  return { isLeader: () => leader, onChange: (f) => { subs.add(f); } };
}

export function createRelay(name = 'draqen-rt-fanout') {
  if (typeof BroadcastChannel === 'undefined') return null;
  const bc = new BroadcastChannel(name);
  return { post: (m) => bc.postMessage(m), onMessage: (f) => { bc.onmessage = (e) => f(e.data); } };
}
