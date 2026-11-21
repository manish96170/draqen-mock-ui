import { useId } from 'react';
import './styles.css';

/** Radio group (native radios give arrow-key roving for free). */
export function RadioGroup({ options, value, onChange, label, name }) {
  const gen = useId();
  return (
    <div role="radiogroup" aria-label={label} className="dq-radios">
      {options.map((o) => (
        <label key={o.id} className="dq-radio">
          <input type="radio" name={name || gen} checked={value === o.id} onChange={() => onChange(o.id)} disabled={o.disabled} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}
