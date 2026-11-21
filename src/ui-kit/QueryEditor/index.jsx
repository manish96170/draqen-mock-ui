import { useId, useRef, useState } from 'react';
import { suggest } from './parse.js';
import { Chip } from '../Chip/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';
import { isCommitEnter } from '../_core/ime.js';

export { parseQuery, printQuery, suggest } from './parse.js';

/**
 * Text query editor with autocomplete (fields, values) and inline error hints. Pair with parseQuery/printQuery to sync with a visual builder.
 * @param {{value:string, onChange:(v:string)=>void, fields:any[], errors?:{start:number,end:number,message:string}[], examples?:string[], history?:string[], label?:string}} props
 */
export function QueryEditor({ value, onChange, fields, errors = [], examples = [], history = [], label }) {
  const L = useKitLabels();
  label ??= L.query;
  const id = useId(); const ref = useRef(null);
  const [caret, setCaret] = useState(0); const [open, setOpen] = useState(false); const [idx, setIdx] = useState(0);
  const sg = suggest(value, caret, fields);
  const show = open && sg.items.length > 0;
  const pick = (it) => {
    const next = value.slice(0, sg.start) + (sg.prefix || '') + it.label + value.slice(caret);
    onChange(next); setIdx(0);
    const pos = sg.start + (sg.prefix || '').length + it.label.length;
    requestAnimationFrame(() => { ref.current?.setSelectionRange(pos, pos); setCaret(pos); });
  };
  const onKey = (e) => {
    if (!show) { if (e.key === ' ' && e.ctrlKey) { e.preventDefault(); setOpen(true); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => (i + 1) % sg.items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => (i - 1 + sg.items.length) % sg.items.length); }
    else if (e.key === 'Enter' || e.key === 'Tab') { if (e.key === 'Enter' && !isCommitEnter(e)) return; e.preventDefault(); pick(sg.items[idx]); }
    else if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); }
  };
  return (
    <div className="dq-qe">
      <label htmlFor={id} className="dq-qe__label">{label}</label>
      <div className="dq-qe__wrap">
        <textarea id={id} ref={ref} className={cx('dq-qe__input', errors.length && 'is-invalid')} rows={2} spellCheck={false} value={value} role="combobox" aria-expanded={show} aria-controls={`${id}-l`}
          aria-invalid={errors.length > 0 || undefined} aria-describedby={`${id}-e`} aria-activedescendant={show ? `${id}-o${idx}` : undefined} placeholder="status:todo,doing assignee:ada -label:bug"
          onChange={(e) => { onChange(e.target.value); setCaret(e.target.selectionStart); setOpen(true); setIdx(0); }} onKeyDown={onKey}
          onKeyUp={(e) => setCaret(e.target.selectionStart)} onClick={(e) => setCaret(e.target.selectionStart)} onBlur={() => setOpen(false)} />
        {show && (
          <ul id={`${id}-l`} role="listbox" className="dq-qe__list">
            {sg.items.map((it, i) => <li key={it.id + it.label} id={`${id}-o${i}`} role="option" aria-selected={i === idx} className={cx(i === idx && 'is-on')} onMouseDown={(e) => { e.preventDefault(); pick(it); }}><code>{it.label}</code><span>{it.hint}</span></li>)}
          </ul>
        )}
      </div>
      <ul id={`${id}-e`} className="dq-qe__errors" aria-live="polite">
        {errors.map((er, i) => <li key={i}><code>{value.slice(er.start, er.end)}</code> {er.message}</li>)}
      </ul>
      {(examples.length > 0 || history.length > 0) && (
        <div className="dq-qe__chips">
          {examples.map((x) => <Chip key={x} icon="sparkle" onClick={() => onChange(x)}>{x}</Chip>)}
          {history.map((x) => <Chip key={x} icon="clock" onClick={() => onChange(x)}>{x}</Chip>)}
        </div>
      )}
    </div>
  );
}
