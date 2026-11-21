import { Icon } from '../Icon/index.jsx';
import './styles.css';

export function EmptyState({ icon = 'inbox', title, description, action }) {
  return (
    <div className="dq-empty" role="status">
      <span className="dq-empty__icon"><Icon name={icon} size={24} /></span>
      <h3 className="dq-empty__title">{title}</h3>
      {description && <p className="dq-empty__desc">{description}</p>}
      {action}
    </div>
  );
}
