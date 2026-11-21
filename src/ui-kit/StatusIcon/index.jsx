import './styles.css';

const NAMES = { triage: 'Triage', backlog: 'Backlog', unstarted: 'Unstarted', started: 'In progress', completed: 'Completed', canceled: 'Canceled' };
/** Status glyph; shape encodes category (never colour alone). `progress` 0..1 for started. */
export function StatusIcon({ category = 'unstarted', color, progress = 0.5, size = 14, title }) {
  const c = color || `var(--dq-status-${category})`;
  const r = 5.5;
  let inner = null;
  if (category === 'started') {
    const a = progress * 2 * Math.PI;
    const x = 7 + 3 * Math.sin(a), y = 7 - 3 * Math.cos(a);
    inner = progress >= 1 ? <circle cx="7" cy="7" r="3" fill={c} /> : <path d={`M7 7V4A3 3 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y}Z`} fill={c} />;
  }
  if (category === 'triage') inner = <circle cx="7" cy="7" r="1.8" fill={c} />;
  return (
    <svg className="dq-status" width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={title || NAMES[category]}>
      {category === 'completed' ? <><circle cx="7" cy="7" r="6" fill={c} /><path d="M4.3 7.2l1.9 1.9 3.5-3.7" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>
        : category === 'canceled' ? <><circle cx="7" cy="7" r="6" fill={c} /><path d="M4.8 4.8l4.4 4.4M9.200 4.800L4.800 9.200" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" /></>
          : <><circle cx="7" cy="7" r={r} fill="none" stroke={c} strokeWidth="1.5" strokeDasharray={category === 'backlog' || category === 'triage' ? '2 1.6' : undefined} />{inner}</>}
    </svg>
  );
}
