import { Icon } from '../Icon/index.jsx';
import './styles.css';

const ICON = { info: 'info', success: 'check', warning: 'warning', danger: 'warning', internal: 'lock' };
/** Inline banner. `role=alert` for warning/danger. */
export function Banner({ tone = 'info', title, children, action, onDismiss }) {
  return (
    <div className={`dq-banner dq-banner--${tone}`} role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}>
      <Icon name={ICON[tone]} />
      <div className="dq-banner__body">{title && <strong>{title}</strong>} {children}</div>
      {action}
      {onDismiss && <button className="dq-banner__x" aria-label="Dismiss" onClick={onDismiss}><Icon name="x" size={14} /></button>}
    </div>
  );
}
