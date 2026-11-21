import { useEffect, useRef } from 'react';
import './styles.css';

export function Checkbox({ checked, indeterminate, onChange, label, disabled, ...rest }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <label className="dq-check">
      <input ref={ref} type="checkbox" checked={!!checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked, e)} {...rest} />
      {label && <span>{label}</span>}
    </label>
  );
}
