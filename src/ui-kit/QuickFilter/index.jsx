import { useMemo, useState } from 'react';
import { useActive } from '../Menu/useRoving.js';
import { cx } from '../_core/cx.js';
import { uid } from '../_core/ids.js';
import './styles.css';

/**
 * Quick value filter input: a combobox that searches the values of every field at once. `search(query)` returns [{field, id, label, group, multi}] already ranked
 * (the host owns ranking and limits); choosing a result calls `onPick(item)`. Results are grouped under their field name; with no query nothing is listed.
 * @param {{search:(q:string)=>any[], onPick:(item:any)=>void, placeholder?:string, emptyLabel?:string, label?:string}} props
 */
export function QuickFilter({ search, onPick, placeholder = 'Search values', emptyLabel = 'No matching value', label }) {
  const [q, setQ] = useState('');
  const [lid] = useState(() => uid('qf'));
  const results = useMemo(() => (q.trim() ? search(q) : []), [q, search]);
  const choose = (i) => { const r = results[i]; if (r) { onPick(r); setQ(''); } };
  const { active, setActive, onKeyDown } = useActive(results.length, choose);
  const groups = [...new Set(results.map((r) => r.group))];
  const idx = (r) => results.indexOf(r);
  const open = q.trim().length > 0;
  return (
    <div className="dq-quick" onKeyDown={onKeyDown}>
      <input autoFocus className="dq-quick__input" role="combobox" aria-expanded={results.length > 0} aria-controls={results.length ? lid : undefined} aria-autocomplete="list" aria-label={label || placeholder} placeholder={placeholder} value={q}
        aria-activedescendant={results[active] ? `${lid}-${active}` : undefined} onChange={(e) => { setQ(e.target.value); setActive(0); }} />
      {open && !results.length && <p role="status" className="dq-quick__empty">{emptyLabel}</p>}
      {open && results.length > 0 && (
        <ul id={lid} role="listbox" aria-label={label || placeholder} className="dq-quick__list">
          {groups.map((g) => (
            <li key={g} role="presentation">
              <ul role="group" aria-label={g} className="dq-quick__group">
                <li role="presentation" className="dq-quick__head" aria-hidden="true">{g}</li>
                {results.filter((r) => r.group === g).map((r) => (
                  <li key={`${r.field}:${r.id}`} id={`${lid}-${idx(r)}`} role="option" aria-selected={idx(r) === active} className={cx('dq-quick__opt', idx(r) === active && 'is-active')}
                    onMouseMove={() => setActive(idx(r))} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(idx(r))}>
                    <span className="dq-quick__label">{r.label}</span>
                    <span className="dq-quick__op">{r.multi ? 'includes any' : 'is'}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
