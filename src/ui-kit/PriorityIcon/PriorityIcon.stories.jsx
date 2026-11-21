import { PriorityIcon, PRIORITIES } from './index.jsx';

export const Levels = () => <div style={{ display: 'flex', gap: 16 }}>{PRIORITIES.map((p, i) => <span key={p}><PriorityIcon level={i} size={20} /> {p}</span>)}</div>;
