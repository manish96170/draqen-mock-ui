import './styles.css';

/** Details-sidebar row: label + value slot (value is usually a Picker trigger). */
export function PropertyRow({ label, children, readOnly }) {
  return (
    <div className="dq-prop" role="group" aria-label={label}>
      <span className="dq-prop__label">{label}</span>
      <div className="dq-prop__value" data-readonly={readOnly || undefined}>{children}</div>
    </div>
  );
}
