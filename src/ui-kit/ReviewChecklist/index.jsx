import { useId, useState } from 'react';
import { Checkbox } from '../Checkbox/index.jsx';
import { Textarea } from '../Textarea/index.jsx';
import './styles.css';

/**
 * "Reviewed" checkbox with an optional note (controlled).
 * @param {{label?:string, checked:boolean, note:string, onChecked:(v:boolean)=>void, onNote:(v:string)=>void, subject:string}} props
 */
export function ReviewChecklist({ label = 'Reviewed', checked, note, onChecked, onNote, subject }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="dq-rvc">
      <div className="dq-rvc__row">
        <Checkbox checked={checked} onChange={onChecked} label={label} aria-label={`${label}: ${subject}`} />
        <button type="button" className="dq-rvc__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{note ? 'Note' : 'Add note'}{note && !open ? ' ·' : ''}</button>
      </div>
      {note && !open && <p className="dq-rvc__preview">{note}</p>}
      <div id={id} hidden={!open}>
        <Textarea rows={3} value={note} placeholder="Findings, questions, decisions for the owner…" aria-label={`Review note: ${subject}`} onChange={(e) => onNote(e.target.value)} />
      </div>
    </div>
  );
}
