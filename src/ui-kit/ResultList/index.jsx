import { Icon } from '../Icon/index.jsx';
import './styles.css';

const META = { true: ['check', 'Passed'], false: ['x', 'Failed'], null: ['minus', 'Skipped'] };
/**
 * Test-run / explainer results. `ok`: true passed, false failed, null skipped (shape + text, not colour alone).
 * @param {{items:{id:string, ok:boolean|null, label:any, detail?:any}[], label?:string}} props
 */
export function ResultList({ items, label }) {
  return (
    <ul className="dq-results" aria-label={label}>
      {items.map((it) => {
        const [icon, word] = META[String(it.ok)];
        return (
          <li key={it.id} className={`dq-results__item dq-results__item--${String(it.ok)}`}>
            <span className="dq-results__icon"><Icon name={icon} size={14} /><span className="dq-results__sr">{word}</span></span>
            <div><div>{it.label}</div>{it.detail && <div className="dq-results__detail">{it.detail}</div>}</div>
          </li>
        );
      })}
    </ul>
  );
}
