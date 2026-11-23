import { useState } from 'react';
import { Popover } from '../Popover/index.jsx';
import { Icon } from '../Icon/index.jsx';
import { Kbd } from '../Kbd/index.jsx';
import { cx } from '../_core/cx.js';
import { useActive } from './useRoving.js';
import './styles.css';

/** @typedef {{id:string,label:string,icon?:string,shortcut?:string,danger?:boolean,disabled?:boolean,separator?:boolean,onSelect?:()=>void}} MenuItem */

export function MenuList({ items, onClose, label }) {
  const real = items.filter((i) => !i.separator);
  const pick = (i) => { if (i && !i.disabled) { i.onSelect?.(); onClose?.(); } };
  const { active, setActive, onKeyDown } = useActive(real.length, (n) => pick(real[n]));
  return (
    <div role="menu" aria-label={label} className="dq-menu" tabIndex={0} onKeyDown={onKeyDown} ref={(el) => el?.focus({ preventScroll: true })}>
      {items.map((it, k) => {
        if (it.separator) return <div key={'s' + k} role="separator" className="dq-menu__sep" />;
        const n = real.indexOf(it);
        return (
          <div key={it.id} role="menuitem" aria-disabled={it.disabled || undefined} onMouseMove={() => setActive(n)} onClick={() => pick(it)}
            className={cx('dq-menu__item', n === active && 'is-active', it.danger && 'is-danger', it.disabled && 'is-disabled')}>
            {it.icon && <Icon name={it.icon} />}<span className="dq-menu__label">{it.label}</span>
            {it.shortcut && <Kbd keys={it.shortcut} />}
          </div>
        );
      })}
    </div>
  );
}

/** Button-triggered menu. */
export function Menu({ trigger, items, label, placement, open, onOpenChange }) {
  return (
    <Popover trigger={trigger} role="menu" label={label} placement={placement} initialFocus={-1} open={open} onOpenChange={onOpenChange}>
      {({ close }) => <MenuList items={items} onClose={close} label={label} />}
    </Popover>
  );
}

/** Right-click menu around arbitrary content. */
export function ContextMenu({ items, label, children }) {
  const [pos, setPos] = useState(null);
  return (
    <div onContextMenu={(e) => { e.preventDefault(); setPos({ x: e.clientX, y: e.clientY }); }} style={{ display: 'contents' }}>
      {children}
      {pos && (
        <div className="dq-ctx" style={{ left: pos.x, top: pos.y }} onKeyDown={(e) => e.key === 'Escape' && setPos(null)}>
          <div className="dq-ctx__scrim" onClick={() => setPos(null)} onContextMenu={(e) => { e.preventDefault(); setPos(null); }} />
          <div className="dq-popover dq-ctx__panel"><MenuList items={items} label={label} onClose={() => setPos(null)} /></div>
        </div>
      )}
    </div>
  );
}
