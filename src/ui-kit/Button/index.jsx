import { cx } from '../_core/cx.js';
import { Icon } from '../Icon/index.jsx';
import './styles.css';

/**
 * @param {{variant?:'primary'|'secondary'|'ghost'|'danger', size?:'sm'|'md'|'lg', icon?:string, loading?:boolean, kbd?:string, block?:boolean} & Record<string, any>} props
 */
export function Button({ variant = 'secondary', size = 'md', icon, loading, kbd, block, className, children, disabled, ref, type = 'button', ...rest }) {
  return (
    <button ref={ref} type={type} className={cx('dq-btn', `dq-btn--${variant}`, `dq-btn--${size}`, block && 'dq-btn--block', className)}
      disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="dq-btn__spin" aria-hidden="true" /> : icon && <Icon name={icon} />}
      {children != null && <span className="dq-btn__label">{children}</span>}
      {kbd && <kbd className="dq-btn__kbd">{kbd}</kbd>}
    </button>
  );
}
