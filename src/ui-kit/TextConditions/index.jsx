import { Select } from '../Select/index.jsx';
import { Input } from '../Input/index.jsx';
import { Button } from '../Button/index.jsx';
import { IconButton } from '../IconButton/index.jsx';
import { RadioGroup } from '../Radio/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

const OPS = [{ id: 'contains', label: 'contains' }, { id: 'not_contains', label: 'does not contain' }, { id: 'starts_with', label: 'starts with' }];
const MATCH = [{ id: 'all', label: 'ALL conditions (AND)' }, { id: 'any', label: 'ANY condition (OR)' }];
/**
 * Text conditions on fields (title, description ...) combined with ALL / ANY.
 * @param {{value:{match:'all'|'any', rows:{id:string,field:string,op:string,text:string}[]}, onChange:(v:any)=>void, fields:{id:string,label:string}[], addLabel?:string}} props
 */
export function TextConditions({ value, onChange, fields, addLabel }) {
  const L = useKitLabels();
  addLabel ??= L.add_text_condition;
  const setRow = (id, patch) => onChange({ ...value, rows: value.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  const add = () => onChange({ ...value, rows: [...value.rows, { id: `tc-${Date.now()}`, field: fields[0].id, op: 'contains', text: '' }] });
  return (
    <div className="dq-tc">
      <RadioGroup label="Combine text conditions" options={MATCH} value={value.match} onChange={(match) => onChange({ ...value, match })} />
      {value.rows.map((r, i) => (
        <div key={r.id} className="dq-tc__row">
          <span className="dq-tc__join">{i === 0 ? 'Where' : value.match === 'all' ? 'AND' : 'OR'}</span>
          <Select aria-label="Field" options={fields} value={r.field} onChange={(field) => setRow(r.id, { field })} />
          <Select aria-label="Operator" options={OPS} value={r.op} onChange={(op) => setRow(r.id, { op })} />
          <Input aria-label="Text" placeholder="word or phrase" value={r.text} onChange={(e) => setRow(r.id, { text: e.target.value })} />
          <IconButton icon="x" label="Remove condition" onClick={() => onChange({ ...value, rows: value.rows.filter((x) => x.id !== r.id) })} />
        </div>
      ))}
      <Button size="sm" icon="plus" onClick={add}>{addLabel}</Button>
    </div>
  );
}
