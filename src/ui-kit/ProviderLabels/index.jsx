import { Picker } from '../Picker/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { Button } from '../Button/index.jsx';
import './styles.css';

export const MAX_LABEL_CHANGES = 20;

/**
 * Provider (GitHub-style) labels of a pull request: chips plus a "+" picker that searches the provider's existing labels only (F29 RULE-30).
 * `unsupported` (Bitbucket) disables editing with a reason; `readOnly` hides the picker.
 * @param {{labels:string[], available:string[], onChange:(next:string[])=>void, readOnly?:boolean, unsupported?:string}} props
 */
export function ProviderLabels({ labels, available, onChange, readOnly, unsupported }) {
  const options = available.map((l) => ({ id: l, label: l }));
  return (
    <div className="dq-pl">
      <div className="dq-pl__chips">
        {labels.map((l) => <Chip key={l} icon="tag" onRemove={readOnly || unsupported ? undefined : () => onChange(labels.filter((x) => x !== l))} removeLabel={`Remove label ${l}`}>{l}</Chip>)}
        {!labels.length && <span className="dq-pl__none">No labels</span>}
        {!readOnly && !unsupported && (
          <Picker multi label="Labels" placeholder="Search provider labels…" options={options} value={labels} onChange={onChange} emptyLabel="No such label on the provider"
            trigger={<Button size="sm" variant="ghost" icon="plus" aria-label="Edit labels">Label</Button>} />
        )}
      </div>
      {unsupported && <p className="dq-pl__note">{unsupported}</p>}
    </div>
  );
}
