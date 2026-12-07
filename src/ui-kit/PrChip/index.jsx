import { Icon } from '../Icon/index.jsx';
import './styles.css';

/**
 * Linked pull request count (F08b section 8): a small button with the number; omitted when the count is zero.
 * `count` must already follow the viewer rules (open plus merged, repository visibility); the accessible name is "N linked pull requests".
 */
export function PrChip({ count, onOpen, label = `${count} linked pull requests`, tabIndex }) {
  if (!(count > 0)) return null;
  return (
    <button type="button" className="dq-prchip" aria-label={label} title={label} tabIndex={tabIndex} onClick={(e) => { e.stopPropagation(); onOpen?.(e); }} onDoubleClick={(e) => e.stopPropagation()}>
      <Icon name="code" size={12} aria-hidden="true" /><span className="dq-tabular" aria-hidden="true">{count}</span>
    </button>
  );
}
