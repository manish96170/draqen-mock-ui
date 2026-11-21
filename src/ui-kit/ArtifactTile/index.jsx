import { cx } from '../_core/cx.js';
import { Icon } from '../Icon/index.jsx';
import './styles.css';

/**
 * Link to one reviewable artifact. Opens in a new tab (`target=_blank rel=noopener`). `variant="button"` renders the primary "Open" button.
 * @param {{href:string, title:string, hint?:string, meta?:string, status?:'reviewed'|'draft'|'pending'|'unverified', variant?:'tile'|'button', external?:boolean, label?:string}} props
 */
export function ArtifactTile({ href, title, hint, meta, status, variant = 'tile', label, className }) {
  const flagged = status && status !== 'draft';
  return (
    <a className={cx('dq-atile', `dq-atile--${variant}`, flagged && `dq-atile--${status}`, className)} href={href} target="_blank" rel="noopener" aria-label={`${variant === 'button' ? `${label || 'Open'}: ${title}` : title}, opens in a new tab`}>
      <span className="dq-atile__main">
        <span className="dq-atile__title">{variant === 'button' ? (label || 'Open') : title}</span>
        {hint && variant === 'tile' && <span className="dq-atile__hint">{hint}</span>}
      </span>
      {meta && variant === 'tile' && <span className="dq-atile__meta dq-tabular">{meta}</span>}
      {flagged && variant === 'tile' && <span className="dq-atile__flag">{status}</span>}
      <Icon name="link" size={14} className="dq-atile__ico" />
    </a>
  );
}
