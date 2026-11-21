import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * Horizontal state machine: states with arrows; the current one is marked (aria-current) and past ones are ticked.
 * @param {{states:{id:string,label:string,detail?:string}[], current:string, label:string}} props
 */
export function StateFlow({ states, current, label }) {
  const at = states.findIndex((s) => s.id === current);
  return (
    <ol className="dq-flow" aria-label={label}>
      {states.map((s, i) => (
        <li key={s.id} aria-current={i === at ? 'step' : undefined} className={cx('dq-flow__s', i < at && 'is-past', i === at && 'is-now')}>
          <span className="dq-flow__name">{i < at ? '✓ ' : ''}{s.label}</span>{s.detail && <span className="dq-flow__detail">{s.detail}</span>}
        </li>
      ))}
    </ol>
  );
}
