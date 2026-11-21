import './styles.css';

export const PRIORITIES = ['No priority', 'Urgent', 'High', 'Medium', 'Low'];
/** level 0=none,1=urgent,2=high,3=medium,4=low. Shape encodes level. */
export function PriorityIcon({ level = 0, size = 14, title }) {
  const label = title || PRIORITIES[level];
  if (level === 1) return <svg width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={label} className="dq-prio dq-prio--urgent"><rect x="1" y="1" width="12" height="12" rx="3" fill="currentColor" /><path d="M7 4v3.500M7 9.500h.01" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  if (level === 0) return <svg width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={label} className="dq-prio"><path d="M2 4h2M6 4h2M10 4h2M2 7h2M6 7h2M10 7h2M2 10h2M6 10h2M10 10h2" stroke="currentColor" strokeWidth="0" /><path d="M2 7h2.500M5.800 7h2.500M9.500 7h2.500" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  const on = { 2: 3, 3: 2, 4: 1 }[level];
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={label} className="dq-prio">
      {[0, 1, 2].map((i) => <rect key={i} x={2 + i * 4} y={9 - i * 3} width="2.400" height={3 + i * 3} rx="0.8" fill="currentColor" opacity={i < on ? 1 : 0.3} />)}
    </svg>
  );
}
