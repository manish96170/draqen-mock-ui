import './styles.css';

/** Determinate (value 0-100) or indeterminate (value undefined) progress. */
export function ProgressBar({ value, label, tone = 'accent' }) {
  return (
    <div className={`dq-progress dq-progress--${tone}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <span className={value == null ? 'dq-progress__bar is-indet' : 'dq-progress__bar'} style={value == null ? undefined : { width: `${value}%` }} />
    </div>
  );
}
