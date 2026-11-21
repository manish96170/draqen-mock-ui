import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * Compact one-line row for widgets and small lists (leading visual, title, meta, trailing). Store-free.
 * @param {{leading?:any, kicker?:string, title:any, meta?:any, trailing?:any, onClick?:()=>void, active?:boolean}} props
 */
export function MiniRow({ leading, kicker, title, meta, trailing, onClick, active }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag type={onClick ? 'button' : undefined} className={cx('dq-mini', onClick && 'dq-mini--click', active && 'is-active')} onClick={onClick}>
      {leading && <span className="dq-mini__lead">{leading}</span>}
      {kicker && <span className="dq-mini__key dq-tabular">{kicker}</span>}
      <span className="dq-mini__title">{title}</span>
      {meta && <span className="dq-mini__meta dq-tabular">{meta}</span>}
      {trailing}
    </Tag>
  );
}
