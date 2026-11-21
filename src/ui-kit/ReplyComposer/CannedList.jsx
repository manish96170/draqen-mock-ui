import { useEffect, useState } from 'react';
import { cx } from '../_core/cx.js';
import { isCommitEnter } from '../_core/ime.js';

/** Inline listbox of canned responses filtered by `query`; Arrow keys / Enter / Esc are driven by the composer through `onKey`. */
export function CannedList({ items, query, onPick, onClose, label, empty, keyRef }) {
  const q = query.toLowerCase();
  const list = items.filter((c) => `${c.title} ${c.shortcut || ''}`.toLowerCase().includes(q)).slice(0, 8);
  const [at, setAt] = useState(0);
  useEffect(() => setAt(0), [query]);
  keyRef.current = (e) => {
    if (e.key === 'ArrowDown') setAt((at + 1) % Math.max(list.length, 1));
    else if (e.key === 'ArrowUp') setAt((at - 1 + list.length) % Math.max(list.length, 1));
    else if (isCommitEnter(e) && list[at]) onPick(list[at]);
    else if (e.key === 'Escape') onClose();
    else return false;
    return true;
  };
  return (
    <ul role="listbox" aria-label={label} className="dq-reply__canned">
      {list.map((c, i) => (
        <li key={c.id} role="option" aria-selected={i === at} className={cx(i === at && 'is-active')} onMouseDown={(e) => { e.preventDefault(); onPick(c); }}>
          <strong>{c.title}</strong><span>{c.shortcut ? `/${c.shortcut}` : c.category}</span>
        </li>
      ))}
      {!list.length && <li role="presentation" className="dq-reply__none">{empty}</li>}
    </ul>
  );
}
