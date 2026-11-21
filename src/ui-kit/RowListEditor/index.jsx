import { Input } from '../Input/index.jsx';
import { Button } from '../Button/index.jsx';
import { IconButton } from '../IconButton/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';
import { isCommitEnter } from '../_core/ime.js';

/**
 * Editable list of single-line rows (sub-issue titles at create). Enter adds a row, Backspace on an empty row removes it.
 * @param {{rows:{id:string,title:string}[], onChange:(rows:any[])=>void, addLabel:string, placeholder?:string, removeLabel?:string, max?:number, label?:string}} props
 */
export function RowListEditor({ rows, onChange, addLabel, placeholder, removeLabel, max = 20, label }) {
  const L = useKitLabels();
  removeLabel ??= L.remove;
  const set = (i, title) => onChange(rows.map((r, j) => (j === i ? { ...r, title } : r)));
  const add = () => rows.length < max && onChange([...rows, { id: `r${Date.now()}${rows.length}`, title: '' }]);
  return (
    <div className="dq-rowlist" role="group" aria-label={label}>
      {rows.map((r, i) => (
        <div key={r.id} className="dq-rowlist__row">
          <Input value={r.title} placeholder={placeholder} aria-label={`${label || ''} ${i + 1}`}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (isCommitEnter(e)) { e.preventDefault(); e.stopPropagation(); add(); }
              if (e.key === 'Backspace' && !r.title) { e.preventDefault(); onChange(rows.filter((_, j) => j !== i)); }
            }} />
          <IconButton icon="x" size="sm" label={`${removeLabel} ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))} />
        </div>
      ))}
      <Button size="sm" variant="ghost" icon="plus" disabled={rows.length >= max} onClick={add}>{addLabel}</Button>
    </div>
  );
}
