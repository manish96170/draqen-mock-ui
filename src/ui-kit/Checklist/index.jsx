import { Icon } from '../Icon/index.jsx';
import { Button } from '../Button/index.jsx';
import { ProgressBar } from '../ProgressBar/index.jsx';
import './styles.css';

/**
 * Onboarding checklist. Each item: done state, optional action.
 * @param {{title:string, items:{id:string,label:string,hint?:string,done:boolean,actionLabel?:string,onAction?:()=>void}[], progressLabel?:string}} props
 */
export function Checklist({ title, items, progressLabel, footer }) {
  const done = items.filter((i) => i.done).length;
  return (
    <section className="dq-check-list" aria-label={title}>
      <h2 className="dq-check-list__title">{title}</h2>
      <p className="dq-check-list__prog">{progressLabel || `${done} / ${items.length}`}</p>
      <ProgressBar value={Math.round(100 * done / Math.max(1, items.length))} label={title} />
      <ol className="dq-check-list__items">
        {items.map((i) => (
          <li key={i.id} className={i.done ? 'is-done' : ''}>
            <span className="dq-check-list__mark"><Icon name={i.done ? 'check' : 'dot'} size={14} title={i.done ? 'Done' : 'To do'} /></span>
            <span className="dq-check-list__text"><strong>{i.label}</strong>{i.hint && <small>{i.hint}</small>}</span>
            {!i.done && i.onAction && <Button size="sm" onClick={i.onAction}>{i.actionLabel}</Button>}
          </li>
        ))}
      </ol>
      {footer && <div className="dq-check-list__foot">{footer}</div>}
    </section>
  );
}
