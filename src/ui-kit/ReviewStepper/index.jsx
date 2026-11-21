import { cx } from '../_core/cx.js';
import { Icon } from '../Icon/index.jsx';
import './styles.css';

/**
 * Numbered steps. With `onSelect` each step is a button (review order); without it the list is read-only (demo tour, `time` shown).
 * @param {{steps:{id:string|number, n:number, title:string, blurb?:string, time?:string, done?:number, total?:number}[], onSelect?:(id:any)=>void, label:string, orientation?:'horizontal'|'vertical'}} props
 */
export function ReviewStepper({ steps, onSelect, label, orientation = 'horizontal' }) {
  return (
    <ol className={cx('dq-stepper', `dq-stepper--${orientation}`)} aria-label={label}>
      {steps.map((s) => {
        const complete = s.total > 0 && s.done === s.total;
        const body = (
          <>
            <span className={cx('dq-stepper__n dq-tabular', complete && 'is-done')} aria-hidden="true">{complete ? <Icon name="check" size={14} /> : s.n}</span>
            <span className="dq-stepper__text">
              <span className="dq-stepper__title">{s.time && <span className="dq-stepper__time dq-tabular">{s.time}</span>}{s.title}</span>
              {s.blurb && <span className="dq-stepper__blurb">{s.blurb}</span>}
              {s.total > 0 && <span className="dq-stepper__count dq-tabular">{s.done}/{s.total} reviewed</span>}
            </span>
          </>
        );
        return (
          <li key={s.id} className="dq-stepper__li">
            {onSelect
              ? <button type="button" className="dq-stepper__btn" onClick={() => onSelect(s.id)} aria-label={`Step ${s.n}: ${s.title}${s.total ? `, ${s.done} of ${s.total} reviewed` : ''}`}>{body}</button>
              : <div className="dq-stepper__btn dq-stepper__btn--static">{body}</div>}
          </li>
        );
      })}
    </ol>
  );
}
