import { Icon } from '../Icon/index.jsx';
import './styles.css';

/**
 * Full-page system state (403, 404, banned, maintenance). Store-free.
 * @param {{code?:string, icon?:string, tone?:'neutral'|'danger'|'warning', title:string, description?:string, actions?:any, meta?:any}} props
 */
export function StatusScreen({ code, icon = 'warning', tone = 'neutral', title, description, actions, meta }) {
  return (
    <div className={`dq-sscreen dq-sscreen--${tone}`} role="status">
      <span className="dq-sscreen__icon"><Icon name={icon} size={28} /></span>
      {code && <span className="dq-sscreen__code dq-tabular">{code}</span>}
      <h1 className="dq-sscreen__title">{title}</h1>
      {description && <p className="dq-sscreen__desc">{description}</p>}
      {actions && <div className="dq-sscreen__actions">{actions}</div>}
      {meta && <p className="dq-sscreen__meta">{meta}</p>}
    </div>
  );
}
