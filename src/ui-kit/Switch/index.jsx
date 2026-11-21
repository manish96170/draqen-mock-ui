import { cx } from '../_core/cx.js';
import './styles.css';

export function Switch({ checked, onChange, label, disabled, 'aria-label': ariaLabel }) {
  return (
    <label className={cx('dq-switch', disabled && 'is-disabled')}>
      <input type="checkbox" role="switch" {...{ switch: "" }} aria-label={ariaLabel} checked={!!checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
      <span className="dq-switch__track" aria-hidden="true"><span className="dq-switch__thumb" /></span>
      {label && <span>{label}</span>}
    </label>
  );
}
