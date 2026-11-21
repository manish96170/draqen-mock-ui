import { Chip } from '../Chip/index.jsx';
import { Icon } from '../Icon/index.jsx';
import './styles.css';

const STATUS = { connected: ['success', 'check', 'Connected'], error: ['danger', 'warning', 'Error'], off: ['neutral', 'minus', 'Not set up'] };
/**
 * Integration overview card: status (icon + text), scope, last event, plan badge, actions.
 * @param {{title:string, icon?:string, status:'connected'|'error'|'off', scope?:string, lastEvent?:string, plan?:string, actions?:any, children?:any}} props
 */
export function IntegrationCard({ title, icon = 'link', status, scope, lastEvent, plan, actions, children }) {
  const [tone, ic, text] = STATUS[status];
  return (
    <article className="dq-ic" aria-label={title}>
      <header className="dq-ic__head">
        <span className="dq-ic__logo"><Icon name={icon} size={18} /></span>
        <h3 className="dq-ic__title">{title}</h3>
        {plan && <Chip tone="warning" icon="lock">{plan}</Chip>}
        <Chip tone={tone} icon={ic}>{text}</Chip>
      </header>
      <dl className="dq-ic__meta">
        {scope && <><dt>Scope</dt><dd>{scope}</dd></>}
        <dt>Last event</dt><dd>{lastEvent || 'None yet'}</dd>
      </dl>
      {children}
      <footer className="dq-ic__foot">{actions}</footer>
    </article>
  );
}
