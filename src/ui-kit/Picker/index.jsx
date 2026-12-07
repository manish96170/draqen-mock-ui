import { useEffect, useMemo, useState } from 'react';
import { Popover } from '../Popover/index.jsx';
import { Icon } from '../Icon/index.jsx';
import { useActive } from '../Menu/useRoving.js';
import { cx } from '../_core/cx.js';
import { uid } from '../_core/ids.js';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/** @typedef {{id:string,label:string,leading?:any,hint?:string,keywords?:string}} PickerOption */

function PickerBody({ options, load, value, multi, onPick, close, placeholder, emptyLabel, focus = true }) {
  const [q, setQ] = useState('');
  const [remote, setRemote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lid] = useState(() => uid('pk'));
  useEffect(() => {
    if (!load) return undefined;
    let live = true; setLoading(true);
    const t = setTimeout(() => load(q).then((r) => live && (setRemote(r), setLoading(false))), q ? 150 : 0);
    return () => { live = false; clearTimeout(t); };
  }, [q, load]);
  const list = useMemo(() => {
    const src = remote || options || [];
    const n = q.trim().toLowerCase();
    return load || !n ? src : src.filter((o) => `${o.label} ${o.keywords || ''}`.toLowerCase().includes(n));
  }, [remote, options, q, load]);
  const selected = new Set(multi ? value || [] : [value]);
  const choose = (i) => { const o = list[i]; if (!o) return; onPick(o); if (!multi) close(); };
  const { active, setActive, onKeyDown } = useActive(list.length, choose);
  return (
    <div className="dq-picker" onKeyDown={(e) => { onKeyDown(e); if (e.key === 'Tab') close(); }}>
      <input autoFocus={focus} className="dq-picker__search" placeholder={placeholder} value={q} role="combobox" aria-expanded="true"
        aria-controls={lid} aria-activedescendant={list[active] ? `${lid}-${active}` : undefined} aria-label={placeholder}
        onChange={(e) => { setQ(e.target.value); setActive(0); }} />
      <ul id={lid} role="listbox" aria-multiselectable={multi || undefined} className="dq-picker__list">
        {list.map((o, i) => (
          <li key={o.id} id={`${lid}-${i}`} role="option" aria-selected={selected.has(o.id)} onMouseMove={() => setActive(i)} onClick={() => choose(i)}
            className={cx('dq-picker__opt', i === active && 'is-active')}>
            {multi && <span className={cx('dq-picker__box', selected.has(o.id) && 'is-on')}>{selected.has(o.id) && <Icon name="check" size={12} />}</span>}
            {o.leading}<span className="dq-picker__label">{o.label}</span>
            {o.hint && <span className="dq-picker__hint">{o.hint}</span>}
            {!multi && selected.has(o.id) && <Icon name="check" />}
          </li>
        ))}
        {!list.length && <li className="dq-picker__empty">{loading ? 'Loading…' : emptyLabel}</li>}
      </ul>
    </div>
  );
}

/**
 * Single/multi picker with optional async `load(query)`.
 * @param {{trigger:any, options?:PickerOption[], load?:(q:string)=>Promise<PickerOption[]>, value?:any, multi?:boolean, onChange:(v:any)=>void, open?:boolean, onOpenChange?:(o:boolean)=>void, placeholder?:string, emptyLabel?:string}} props
 */
export function Picker({ trigger, options, load, value, multi, onChange, open, onOpenChange, placeholder, emptyLabel, label }) {
  const L = useKitLabels();
  placeholder ??= L.search_placeholder;
  emptyLabel ??= L.no_results;
  const onPick = (o) => {
    if (!multi) return onChange(o.id);
    const cur = value || [];
    onChange(cur.includes(o.id) ? cur.filter((x) => x !== o.id) : [...cur, o.id]);
  };
  return (
    <Popover trigger={trigger} open={open} onOpenChange={onOpenChange} label={label || placeholder} placement="bottom-start" role="listbox">
      {({ close }) => <PickerBody {...{ options, load, value, multi, onPick, close, placeholder, emptyLabel }} />}
    </Popover>
  );
}

/** Inline (non-popover) list for composing inside other popovers. */
function Inline({ options, value, multi, onChange, onPick, placeholder = 'Search…', emptyLabel = 'No results', focus = true }) {
  const pick = (o) => {
    if (onPick) return onPick(o);
    if (!multi) return onChange?.(o.id);
    const cur = value || [];
    return onChange?.(cur.includes(o.id) ? cur.filter((x) => x !== o.id) : [...cur, o.id]);
  };
  return <PickerBody {...{ options, value, multi, placeholder, emptyLabel, focus }} onPick={pick} close={() => {}} />;
}
Picker.Inline = Inline;
