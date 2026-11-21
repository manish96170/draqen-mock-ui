import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * KPI tile: label, big value, optional hint; `tone` tints the value (never the only signal: hint carries text).
 * @param {{label:string, value:any, hint?:any, tone?:'neutral'|'success'|'warning'|'danger'}} props
 */
export function StatTile({ label, value, hint, tone = 'neutral' }) {
  return (
    <div className={cx('dq-stat', `dq-stat--${tone}`)}>
      <span className="dq-stat__label">{label}</span>
      <span className="dq-stat__value">{value}</span>
      {hint && <span className="dq-stat__hint">{hint}</span>}
    </div>
  );
}
