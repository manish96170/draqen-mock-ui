import { cx } from '../_core/cx.js';
import { Icon } from '../Icon/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Chip / badge. `dot` colour is a hex; `tone` picks a semantic tint.
 * @param {{tone?:'neutral'|'accent'|'success'|'warning'|'danger', dot?:string, icon?:string, onRemove?:()=>void, onClick?:()=>void, removeLabel?:string, children?:any}} props
 */
export function Chip({ tone = 'neutral', dot, icon, onRemove, onClick, removeLabel, className, children, ...rest }) {
  const L = useKitLabels();
  removeLabel ??= L.remove;
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag className={cx('dq-chip', `dq-chip--${tone}`, onClick && 'dq-chip--click', className)}
      type={onClick ? 'button' : undefined} onClick={onClick} {...rest}>
      {dot && <span className="dq-chip__dot" style={{ background: dot }} aria-hidden="true" />}
      {icon && <Icon name={icon} size={14} />}
      <span className="dq-chip__text">{children}</span>
      {onRemove && (
        <button type="button" className="dq-chip__x" aria-label={removeLabel} onClick={(e) => { e.stopPropagation(); onRemove(); }}>
          <Icon name="x" size={12} />
        </button>
      )}
    </Tag>
  );
}
