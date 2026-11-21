import './styles.css';

export const SWATCHES = ['#8b8fa3', '#e5484d', '#f76b15', '#f5d90a', '#30a46c', '#12a594', '#3e63dd', '#8e4ec6', '#d6409f'];

/**
 * Colour swatch radio group (shape = ring on the selected swatch, hex in the accessible name).
 * @param {{value:string, onChange:(hex:string)=>void, label:string, colors?:string[], disabled?:boolean}} props
 */
export function ColorSwatchPicker({ value, onChange, label, colors = SWATCHES, disabled }) {
  return (
    <div className="dq-swatches" role="radiogroup" aria-label={label}>
      {colors.map((c) => (
        <button key={c} type="button" role="radio" aria-checked={c === value} aria-label={c} disabled={disabled}
          className={`dq-swatches__s ${c === value ? 'is-on' : ''}`} style={{ background: c }} onClick={() => onChange(c)} />
      ))}
    </div>
  );
}
