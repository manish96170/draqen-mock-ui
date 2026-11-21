import { Chip } from '../Chip/index.jsx';
import './styles.css';

/**
 * One step of the review order: numbered heading, one line, progress chip and a responsive grid of cards.
 * @param {{id:string, n:number, title:string, blurb?:string, done?:number, total?:number, children?:any}} props
 */
export function HubSection({ id, n, title, blurb, done = 0, total = 0, children }) {
  return (
    <section id={`hub-${id}`} className="dq-hubsec" aria-labelledby={`hub-${id}-h`}>
      <header className="dq-hubsec__head">
        <span className="dq-hubsec__n dq-tabular" aria-hidden="true">{n}</span>
        <div className="dq-hubsec__titles">
          <h2 id={`hub-${id}-h`} className="dq-hubsec__h">{title}</h2>
          {blurb && <p className="dq-hubsec__blurb">{blurb}</p>}
        </div>
        {total > 0 && <Chip tone={done === total ? 'success' : 'neutral'}>{done}/{total} reviewed</Chip>}
      </header>
      <div className="dq-hubsec__grid">{children}</div>
    </section>
  );
}
