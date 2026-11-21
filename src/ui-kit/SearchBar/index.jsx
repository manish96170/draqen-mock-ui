import { useId, useState } from 'react';
import { Chip } from '../Chip/index.jsx';
import { Icon } from '../Icon/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';
import { isCommitEnter } from '../_core/ime.js';

/**
 * Search input with inline `@` filter chips. Typing `@` opens suggestions (`fields`: [{id,label,hint?}]); picking one calls onAddChip(field).
 * @param {{value:string, onChange:(v:string)=>void, chips:{id:string,label:string}[], onRemoveChip:(id:string)=>void, fields:{id:string,label:string,hint?:string}[], onAddChip:(f:any)=>void, onSubmit?:(v:string)=>void, placeholder?:string, label?:string, inputRef?:any}} props
 */
export function SearchBar({ value, onChange, chips, onRemoveChip, fields, onAddChip, onSubmit, placeholder, label, inputRef }) {
  const L = useKitLabels();
  placeholder ??= L.search_placeholder;
  label ??= L.search;
  const [hi, setHi] = useState(0);
  const lid = useId();
  const m = /@(\w*)$/.exec(value);
  const opts = m ? fields.filter((f) => f.label.toLowerCase().includes(m[1].toLowerCase())).slice(0, 8) : [];
  const pick = (f) => { onChange(value.slice(0, m.index)); onAddChip(f); setHi(0); };
  const keys = (e) => {
    if (e.key === 'Enter' && !isCommitEnter(e)) return;
    if (opts.length && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab'].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'ArrowDown') setHi((hi + 1) % opts.length); else if (e.key === 'ArrowUp') setHi((hi + opts.length - 1) % opts.length); else pick(opts[hi % opts.length]);
    } else if (e.key === 'Enter') onSubmit?.(value);
    else if (e.key === 'Backspace' && !value && chips.length) onRemoveChip(chips[chips.length - 1].id);
  };
  return (
    <div className="dq-sbar">
      <div className="dq-sbar__box">
        <Icon name="search" size={16} />
        {chips.map((c) => <Chip key={c.id} tone="accent" onRemove={() => onRemoveChip(c.id)} removeLabel={`Remove ${c.label}`}>{c.label}</Chip>)}
        <input ref={inputRef} className="dq-sbar__input" role="combobox" aria-label={label} aria-expanded={opts.length > 0} aria-controls={lid} aria-autocomplete="list" value={value} placeholder={placeholder}
          onChange={(e) => { onChange(e.target.value); setHi(0); }} onKeyDown={keys} />
      </div>
      {opts.length > 0 && (
        <ul id={lid} role="listbox" className="dq-sbar__list">
          {opts.map((f, i) => <li key={f.id} role="option" aria-selected={i === hi % opts.length} className={i === hi % opts.length ? 'is-on' : ''} onMouseDown={(e) => { e.preventDefault(); pick(f); }}>{f.label}{f.hint && <span>{f.hint}</span>}</li>)}
        </ul>
      )}
    </div>
  );
}
