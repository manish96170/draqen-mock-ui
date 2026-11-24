import { useEffect, useRef, useState } from 'react';
import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * Leader-chord action menu: small list of actions with the letter that triggers each (opened by Mod+Shift+Space in editors).
 * A letter, Enter on the active row or a click runs the item; Esc, blur or `timeout` ms of inactivity closes it.
 * @param {{items:{key:string,label:string,hint?:string,disabled?:boolean,onSelect:()=>void}[], label:string, onClose:()=>void, timeout?:number, className?:string}} props
 */
export function ActionChordMenu({ items, label, onClose, timeout = 4000, className }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const id = setTimeout(onClose, timeout); return () => clearTimeout(id); }, [active, timeout, onClose]);
  const pick = (it) => { if (!it || it.disabled) return; onClose(); it.onSelect(); };
  const onKeyDown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); setActive((a) => (a + (k === 'ArrowDown' ? 1 : items.length - 1)) % items.length); return; }
    if (k === 'Enter') { e.preventDefault(); pick(items[active]); return; }
    const hit = items.find((i) => i.key.toLowerCase() === k.toLowerCase());
    if (hit) { e.preventDefault(); pick(hit); }
    else if (k.length === 1) e.preventDefault();
  };
  return (
    <div ref={ref} role="menu" tabIndex={0} aria-label={label} className={cx('dq-chordmenu', className)} onKeyDown={onKeyDown} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) onClose(); }}>
      {items.map((it, i) => (
        <div key={it.key + it.label} role="menuitem" aria-disabled={it.disabled || undefined} aria-keyshortcuts={it.key} className={cx('dq-chordmenu__item', i === active && 'is-active', it.disabled && 'is-disabled')}
          onMouseMove={() => setActive(i)} onClick={() => pick(it)}>
          <kbd className="dq-chordmenu__key">{it.key.toUpperCase()}</kbd><span className="dq-chordmenu__label">{it.label}</span>{it.hint && <span className="dq-chordmenu__hint">{it.hint}</span>}
        </div>
      ))}
    </div>
  );
}
