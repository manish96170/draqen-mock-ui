import { cx } from '../_core/cx.js';
import '../Input/styles.css';
import './styles.css';

/** Native select styled to the kit (best a11y + mobile). */
export function Select({ options, value, onChange, invalid, className, ...rest }) {
  return (
    <select className={cx('dq-select', invalid && 'is-invalid', className)} value={value} onChange={(e) => onChange?.(e.target.value)} aria-invalid={invalid || undefined} {...rest}>
      {options.map((o) => <option key={o.id} value={o.id} disabled={o.disabled}>{o.label}</option>)}
    </select>
  );
}
