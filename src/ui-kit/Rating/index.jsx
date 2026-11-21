import { Icon } from '../Icon/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Star rating, read-only display (`value` may be fractional) or interactive when `onChange` is given.
 * @param {{value:number, max?:number, onChange?:(n:number)=>void, label?:string, count?:number}} props
 */
export function Rating({ value, max = 5, onChange, label, count }) {
  const L = useKitLabels();
  label ??= L.rating;
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  return (
    <span className="dq-rating" role={onChange ? 'radiogroup' : 'img'} aria-label={`${label}: ${Number(value).toFixed(1)} / ${max}`}>
      {stars.map((n) => {
        const fill = value - (n - 1);
        const star = <span className="dq-rating__star" data-on={fill >= 0.5}><Icon name="star" size={16} /></span>;
        return onChange
          ? <button key={n} type="button" role="radio" aria-checked={Math.round(value) === n} aria-label={`${n}`} className="dq-rating__btn" onClick={() => onChange(n)}>{star}</button>
          : <span key={n}>{star}</span>;
      })}
      <span className="dq-rating__num">{Number(value).toFixed(1)}{count != null && ` (${count})`}</span>
    </span>
  );
}
