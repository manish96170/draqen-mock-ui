import { cx } from '../_core/cx.js';
import { withSync } from '../_core/userInvalid.js';
import '../Input/styles.css';
import './styles.css';

export function Textarea({ invalid, rows = 3, className, onBlur, onInvalid, ...rest }) {
  return <textarea rows={rows} className={cx('dq-textarea', invalid && 'is-invalid', className)} aria-invalid={invalid ? 'true' : 'false'} onBlur={withSync(onBlur, invalid)} onInvalid={withSync(onInvalid, invalid)} {...rest} />;
}
