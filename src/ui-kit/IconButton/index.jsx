import { cx } from '../_core/cx.js';
import { Icon } from '../Icon/index.jsx';
import './styles.css';

/** Icon-only button; `label` is mandatory (accessible name). */
export function IconButton({ icon, label, size = 'md', active, className, ref, ...rest }) {
  return (
    <button ref={ref} type="button" aria-label={label} aria-pressed={active}
      className={cx('dq-iconbtn', `dq-iconbtn--${size}`, active && 'is-active', className)} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
