import { cx } from '../_core/cx.js';
import { Chip } from '../Chip/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Committed vs capacity (points). Over capacity is flagged with an icon and text, not colour alone.
 * @param {{committed:number, capacity:number, label:string, unit?:string, overLabel?:string}} props
 */
export function CapacityBar({ committed, capacity, label, unit = 'pts', overLabel }) {
  const L = useKitLabels();
  overLabel ??= L.over_capacity;
  const over = committed > capacity;
  const max = Math.max(committed, capacity, 1);
  return (
    <div className={cx('dq-cap', over && 'is-over')} role="img" aria-label={`${label}: ${committed} of ${capacity} ${unit}${over ? `, ${overLabel}` : ''}`}>
      <div className="dq-cap__track">
        <span className="dq-cap__fill" style={{ width: `${(Math.min(committed, capacity) / max) * 100}%` }} />
        {over && <span className="dq-cap__over" style={{ width: `${((committed - capacity) / max) * 100}%` }} />}
        <i className="dq-cap__mark" style={{ left: `${(capacity / max) * 100}%` }} />
      </div>
      <span className="dq-cap__txt dq-tabular">{committed} / {capacity} {unit}</span>
      {over && <Chip tone="danger" icon="warning">{overLabel}</Chip>}
    </div>
  );
}
