import { PresenceBar, PresenceCursors } from './index.jsx';

const p = (id, name, x, y) => ({ id, name, x, y, color: '#3e63dd' });
export const Alone = () => <PresenceBar peers={[]} />;
export const OneEditor = () => <PresenceBar peers={[p('a', 'Alice Kim', .2, .2)]} />;
export const Several = () => <PresenceBar peers={[p('a', 'Alice Kim'), p('b', 'Bob Ray'), p('c', 'Cy Lee')]} />;
export const RoomLimit = () => <PresenceBar limit={3} peers={[p('a', 'Alice Kim'), p('b', 'Bob Ray')]} />;
export const Cursors = () => <div style={{ position: 'relative', height: 120, background: 'var(--dq-bg-sunken)' }}><PresenceCursors peers={[p('a', 'Alice Kim', .2, .4), { ...p('b', 'Bob Ray', .6, .6), color: '#e5484d' }]} /></div>;
