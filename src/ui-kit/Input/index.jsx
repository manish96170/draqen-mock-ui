import { cx } from '../_core/cx.js';
import { withSync } from '../_core/userInvalid.js';
import './styles.css';

export function Input({ invalid, variant, className, ref, onBlur, onInvalid, ...rest }) {
  return <input ref={ref} className={cx('dq-input', variant === 'title' && 'dq-input--title', invalid && 'is-invalid', className)} aria-invalid={invalid ? 'true' : 'false'} onBlur={withSync(onBlur, invalid)} onInvalid={withSync(onInvalid, invalid)} {...rest} />;
}
