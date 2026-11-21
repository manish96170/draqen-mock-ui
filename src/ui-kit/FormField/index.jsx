import { cloneElement, useEffect, useId } from 'react';
import { useAnnounce } from '../_core/announce.js';
import './styles.css';

/** Label + control + hint + error wiring (aria-describedby / aria-invalid). A new error is announced once, politely, via the shared live region. */
export function FormField({ label, hint, error, required, children }) {
  const id = useId();
  const say = useAnnounce();
  const desc = error ? `${id}-e` : hint ? `${id}-h` : undefined;
  useEffect(() => { if (error) say(`${typeof label === 'string' ? `${label}: ` : ''}${error}`.replace(/[{}]/g, '')); }, [error]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="dq-field">
      <label htmlFor={id} className="dq-field__label">{label}{required && <span aria-hidden="true"> *</span>}</label>
      {cloneElement(children, { id, 'aria-describedby': desc, invalid: !!error || undefined, required })}
      {error ? <p id={`${id}-e`} className="dq-field__error">{error}</p> : hint && <p id={`${id}-h`} className="dq-field__hint">{hint}</p>}
    </div>
  );
}
