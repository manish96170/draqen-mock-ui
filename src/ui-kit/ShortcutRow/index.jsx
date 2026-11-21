import { useEffect, useState } from 'react';
import { Kbd } from '../Kbd/index.jsx';
import { Button } from '../Button/index.jsx';
import { Chip } from '../Chip/index.jsx';
import './styles.css';

const MODS = new Set(['Control', 'Meta', 'Shift', 'Alt']);
/** Turns a KeyboardEvent into the keymap notation ("mod+shift+k"). */
export const chordOf = (e) => [e.metaKey || e.ctrlKey ? 'mod' : '', e.shiftKey && e.key.length > 1 ? 'shift' : '', e.altKey ? 'alt' : '', e.key.toLowerCase()].filter(Boolean).join('+');

export const display = (keys) => keys.split(' ').map((c) => c.split('+').map((p) => (p.length === 1 ? p.toUpperCase() : p[0].toUpperCase() + p.slice(1))).join('+')).join(' ');

/**
 * One rebindable shortcut: label, current keys, record-new-binding mode, conflict message, reset.
 * @param {{label:string, keys:string, defaultKeys:string, conflict?:string, onChange:(keys:string)=>void, onReset:()=>void, labels?:Record<string,string>}} props
 */
export function ShortcutRow({ label, keys, defaultKeys, conflict, onChange, onReset, labels = {} }) {
  const [rec, setRec] = useState(false);
  useEffect(() => {
    if (!rec) return undefined;
    const on = (e) => {
      if (MODS.has(e.key)) return;
      e.preventDefault(); e.stopPropagation();
      setRec(false);
      if (e.key !== 'Escape') onChange(chordOf(e));
    };
    window.addEventListener('keydown', on, true);
    return () => window.removeEventListener('keydown', on, true);
  }, [rec, onChange]);
  const changed = keys !== defaultKeys;
  return (
    <div className="dq-scrow" data-conflict={conflict ? '' : undefined}>
      <span className="dq-scrow__label">{label}</span>
      <span className="dq-scrow__keys">{rec ? <em>{labels.press || 'Press new keys…'}</em> : <Kbd keys={display(keys)} />}</span>
      <span className="dq-scrow__actions">
        <Button size="sm" variant="ghost" aria-label={`${labels.rebind || 'Rebind'}: ${label}`} onClick={() => setRec(!rec)}>{rec ? labels.cancel || 'Cancel' : labels.rebind || 'Rebind'}</Button>
        {changed && <Button size="sm" variant="ghost" onClick={onReset}>{labels.reset || 'Reset'}</Button>}
      </span>
      {conflict && <Chip tone="danger" className="dq-scrow__conflict">{conflict}</Chip>}
    </div>
  );
}
