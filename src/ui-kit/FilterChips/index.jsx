import { Chip } from '../Chip/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/** Active filter chips: "Field is A, B" with remove. `filters`: [{id,fieldLabel,opLabel,valueLabel}] */
export function FilterChips({ filters, onRemove, onClear, clearLabel }) {
  const L = useKitLabels();
  clearLabel ??= L.clear;
  if (!filters.length) return null;
  return (
    <div className="dq-fchips" role="list" aria-label="Active filters">
      {filters.map((f) => (
        <span role="listitem" key={f.id}>
          <Chip tone="accent" onRemove={() => onRemove(f.id)} removeLabel={`Remove ${f.fieldLabel} filter`}>
            <b>{f.fieldLabel}</b> {f.opLabel} {f.valueLabel}
          </Chip>
        </span>
      ))}
      {onClear && filters.length > 1 && <span role="listitem"><button type="button" className="dq-fchips__clear" onClick={onClear}>{clearLabel}</button></span>}
    </div>
  );
}
