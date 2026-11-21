import { useId, useRef, useState } from 'react';
import { Input } from '../Input/index.jsx';
import { Textarea } from '../Textarea/index.jsx';
import './styles.css';
import { isCommitEnter } from '../_core/ime.js';

const OPEN = /\{\{([\w.]*)$/;
/** Replace `{{token}}` with the sample value (or leave it visible when unknown). */
export const previewSmart = (text, values) => text.replace(/\{\{([\w.]+)\}\}/g, (m, k) => values.find((v) => v.id === k)?.sample ?? m);

/**
 * Text field with `{{` smart-value autocomplete (combobox + listbox, Up/Down/Enter/Esc) and a live preview line.
 * @param {{value:string, onChange:(v:string)=>void, values:{id:string,sample:string,label?:string}[], multiline?:boolean, label?:string, previewLabel?:string}} props
 */
export function SmartValueInput({ value, onChange, values, multiline, label, previewLabel = 'Preview' , ...rest }) {
  const ref = useRef(null);
  const lid = useId();
  const [q, setQ] = useState(null);
  const [idx, setIdx] = useState(0);
  const list = q == null ? [] : values.filter((v) => v.id.toLowerCase().includes(q.toLowerCase()));
  const track = (e) => {
    const m = e.target.value.slice(0, e.target.selectionStart).match(OPEN);
    setQ(m ? m[1] : null); setIdx(0);
  };
  const pick = (v) => {
    const el = ref.current; const pos = el.selectionStart;
    const head = value.slice(0, pos).replace(OPEN, `{{${v.id}}}`);
    onChange(head + value.slice(pos)); setQ(null);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(head.length, head.length); });
  };
  const key = (e) => {
    if (!list.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length); }
    else if (e.key === 'Enter' || e.key === 'Tab') { if (e.key === 'Enter' && !isCommitEnter(e)) return; e.preventDefault(); pick(list[idx]); }
    else if (e.key === 'Escape') { e.stopPropagation(); setQ(null); }
  };
  const Field = multiline ? Textarea : Input;
  const open = list.length > 0;
  return (
    <div className="dq-smart">
      <Field ref={ref} value={value} aria-label={label} role="combobox" aria-expanded={open} aria-controls={lid} aria-autocomplete="list"
        aria-activedescendant={open ? `${lid}-${idx}` : undefined} onKeyDown={key} onKeyUp={(e) => !['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(e.key) && track(e)}
        onChange={(e) => { onChange(e.target.value); track(e); }} {...rest} />
      {open && (
        <ul id={lid} role="listbox" className="dq-smart__list">
          {list.map((v, i) => (
            <li key={v.id} id={`${lid}-${i}`} role="option" aria-selected={i === idx} className={i === idx ? 'is-on' : ''} onMouseDown={(e) => { e.preventDefault(); pick(v); }}>
              <code>{`{{${v.id}}}`}</code><span>{v.label || v.sample}</span>
            </li>
          ))}
        </ul>
      )}
      {value.includes('{{') && <p className="dq-smart__preview"><b>{previewLabel}:</b> {previewSmart(value, values)}</p>}
    </div>
  );
}
