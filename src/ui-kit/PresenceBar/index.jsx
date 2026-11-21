import { useEffect, useRef, useState } from 'react';
import { AvatarStack } from '../Avatar/index.jsx';
import { Banner } from '../Banner/index.jsx';
import './styles.css';

const COLORS = ['#e5484d', '#3e63dd', '#30a46c', '#f76b15', '#8e4ec6', '#0091ff'];
export const presenceColor = (id = '') => COLORS[[...id].reduce((h, c) => h + c.charCodeAt(0), 0) % COLORS.length];

/**
 * MOCK collaboration presence over BroadcastChannel (other tabs of this origin). `bots` = simulated remote editors for single-tab review.
 * Returns peers [{id,name,x,y,color}] (x/y are 0..1 cursor positions inside the editor box) and `moveCursor(x,y)`.
 */
export function usePresence(room, me, bots = []) {
  const [peers, setPeers] = useState({});
  const ch = useRef(null);
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined' || !room || !me) return undefined;
    const c = new BroadcastChannel(`draqen-presence-${room}`);
    ch.current = c;
    const seen = () => Date.now();
    c.onmessage = (e) => { const p = e.data; if (p?.id && p.id !== me.id) setPeers((s) => ({ ...s, [p.id]: { ...p, color: presenceColor(p.id), at: seen() } })); };
    const hello = () => c.postMessage({ id: me.id, name: me.name, x: 0.1, y: 0.1 });
    hello();
    const hb = setInterval(hello, 4000);
    const gc = setInterval(() => setPeers((s) => Object.fromEntries(Object.entries(s).filter(([, p]) => Date.now() - p.at < 12000))), 4000);
    return () => { clearInterval(hb); clearInterval(gc); c.close(); ch.current = null; };
  }, [room, me]);
  const [tick, setTick] = useState(0);
  useEffect(() => { if (!bots.length) return undefined; const i = setInterval(() => setTick((t) => t + 1), 2500); return () => clearInterval(i); }, [bots.length]);
  const botPeers = bots.map((b, i) => ({ ...b, color: presenceColor(b.id), x: 0.15 + ((tick * 0.13 + i * 0.37) % 0.6), y: 0.12 + ((tick * 0.17 + i * 0.29) % 0.6) }));
  const moveCursor = (x, y) => ch.current?.postMessage({ id: me.id, name: me.name, x, y });
  return { peers: [...botPeers, ...Object.values(peers)], moveCursor };
}

/** Avatars + "Alice is editing" + optional room-limit banner. */
export function PresenceBar({ peers, limit = 25, labels = {} }) {
  const names = peers.map((p) => p.name);
  const text = !names.length ? (labels.alone || 'Only you') : names.length === 1 ? (labels.one || '{n} is editing').replace('{n}', names[0]) : (labels.many || '{n} and {m} more are editing').replace('{n}', names[0]).replace('{m}', names.length - 1);
  return (
    <div className="dq-presence">
      <div className="dq-presence__row">
        <AvatarStack people={peers.map((p) => ({ id: p.id, name: p.name }))} max={4} size={22} />
        <span className="dq-presence__text" role="status" aria-live="polite">{text}</span>
      </div>
      {peers.length + 1 >= limit && <Banner tone="warning" title={labels.limit || 'Room limit reached'}>{(labels.limitBody || 'Up to {n} people can edit together. Extra editors join read-only.').replace('{n}', limit)}</Banner>}
    </div>
  );
}

/** Coloured remote cursors; place inside a `position:relative` box. */
export function PresenceCursors({ peers }) {
  return (
    <div className="dq-cursors" aria-hidden="true">
      {peers.map((p) => (
        <span key={p.id} className="dq-cursors__c" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, '--c': p.color }}><i /><b>{p.name.split(' ')[0]}</b></span>
      ))}
    </div>
  );
}
