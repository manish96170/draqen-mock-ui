import { useState } from 'react';
import { Popover } from '../Popover/index.jsx';
import { Button } from '../Button/index.jsx';
import { Picker } from '../Picker/index.jsx';
import { FilterChips } from '../FilterChips/index.jsx';
import { RadioGroup } from '../Radio/index.jsx';
import { QuickFilter } from '../QuickFilter/index.jsx';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Basic filter builder: add field -> operator -> values. Emits leaves {id, field, op:'in'|'nin', value:[ids]}.
 * `quick` = {search, onPick} adds the value search input above the field list (first input of the menu); `fields[].multi` marks multi-valued fields ("includes any").
 * @param {{fields:{id:string,label:string,multi?:boolean,options:{id:string,label:string}[]}[], value:any[], onChange:(v:any[])=>void, quick?:{search:(q:string)=>any[], onPick:(item:any)=>void}}} props
 */
export function FilterBuilder({ fields, value, onChange, addLabel, open, onOpenChange, quick }) {
  const L = useKitLabels();
  addLabel ??= L.filter;
  const [field, setField] = useState(null);
  const [op, setOp] = useState('in');
  const [vals, setVals] = useState([]);
  const f = fields.find((x) => x.id === field);
  const reset = () => { setField(null); setOp('in'); setVals([]); };
  const chips = value.map((l) => {
    const fd = fields.find((x) => x.id === l.field);
    return { id: l.id, fieldLabel: fd?.label, opLabel: fd?.multi ? (l.op === 'nin' ? 'includes none of' : 'includes any of') : l.op === 'nin' ? 'is not' : 'is', valueLabel: l.value.map((v) => fd?.options.find((o) => o.id === v)?.label || v).join(', ') };
  });
  const apply = (close) => {
    if (f && vals.length) onChange([...value, { id: `${field}-${Date.now()}`, field, op, value: vals }]);
    reset(); close();
  };
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <Popover open={open} onOpenChange={(o) => { onOpenChange?.(o); if (!o) reset(); }} label={addLabel} trigger={<Button icon="filter" size="sm">{addLabel}</Button>}>
        {({ close }) => !f ? (
          <div>
            {quick && <QuickFilter search={quick.search} onPick={(item) => { quick.onPick(item); close(); }} label="Search values" />}
            <Picker.Inline options={fields.map((x) => ({ id: x.id, label: x.label }))} onPick={(o) => setField(o.id)} focus={!quick} />
          </div>
        ) : (
          <div style={{ padding: 8, width: 260, display: 'grid', gap: 8 }}>
            <strong>{f.label}</strong>
            <RadioGroup label="Operator" value={op} onChange={setOp} options={[{ id: 'in', label: 'is' }, { id: 'nin', label: 'is not' }]} />
            <Picker.Inline multi options={f.options} value={vals} onChange={setVals} />
            <Button variant="primary" size="sm" disabled={!vals.length} onClick={() => apply(close)}>Apply</Button>
          </div>
        )}
      </Popover>
      <FilterChips filters={chips} onRemove={(id) => onChange(value.filter((l) => l.id !== id))} onClear={() => onChange([])} />
    </div>
  );
}
