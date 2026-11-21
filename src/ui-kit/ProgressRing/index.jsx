import './styles.css';

/**
 * Circular progress (0-100) with centre content. Shape + number carry meaning, tone is secondary.
 * @param {{value:number, size?:number, tone?:'accent'|'success'|'warning'|'danger', label:string, children?:any}} props
 */
export function ProgressRing({ value, size = 56, tone = 'accent', label, children }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={`dq-ring dq-ring--${tone}`} style={{ width: size, height: size }} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)}>
      <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
        <circle cx="18" cy="18" r="15.5" pathLength="100" className="dq-ring__track" />
        <circle cx="18" cy="18" r="15.5" pathLength="100" className="dq-ring__bar" strokeDasharray={`${v} ${100 - v}`} transform="rotate(-90 18 18)" />
      </svg>
      <span className="dq-ring__text dq-tabular">{children ?? `${Math.round(v)}%`}</span>
    </div>
  );
}
