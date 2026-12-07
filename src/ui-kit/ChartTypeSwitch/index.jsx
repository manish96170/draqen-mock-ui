import { useId } from 'react';
import { Button } from '../Button/index.jsx';
import './styles.css';

/**
 * Chart type buttons (Bar, Scatter, Burn-up, Flow). An option with a `reason` is disabled and the reason is shown as text under the buttons (and linked with aria-describedby).
 * @param {{label?:string, value:string, options:{id:string,label:string,reason?:string}[], onChange:(id:string)=>void}} props
 */
export function ChartTypeSwitch({ label = 'Chart type', value, options, onChange }) {
  const uid = useId();
  const why = options.filter((o) => o.reason);
  return (
    <div className="dq-cts">
      <div role="group" aria-label={label} className="dq-cts__row">
        {options.map((o) => <Button key={o.id} size="sm" variant={o.id === value ? 'primary' : 'secondary'} aria-pressed={o.id === value} aria-disabled={o.reason ? true : undefined}
          aria-describedby={o.reason ? `${uid}-${o.id}` : undefined} onClick={() => !o.reason && onChange(o.id)}>{o.label}</Button>)}
      </div>
      {why.map((o) => <p key={o.id} id={`${uid}-${o.id}`} className="dq-cts__why">{o.label}: {o.reason}</p>)}
    </div>
  );
}
