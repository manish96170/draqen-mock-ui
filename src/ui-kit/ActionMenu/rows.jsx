import { Icon } from '../Icon/index.jsx';
import { Kbd } from '../Kbd/index.jsx';
import { cx } from '../_core/cx.js';

/** @typedef {{id:string,label:string,lead?:any,icon?:string,swatch?:string,shortcut?:string,hint?:string,checked?:boolean|'mixed',box?:boolean,danger?:boolean,disabled?:boolean,reason?:string,separator?:boolean,heading?:string,key?:string,keepOpen?:boolean,sub?:any,onSelect?:()=>void,announce?:string}} ActionItem */

const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Prefix matches first, then substring (diacritic-insensitive). Headings and separators are dropped while filtering; `always` rows stay. */
export function filterItems(items, q) {
  const n = fold(q.trim());
  if (!n) return items;
  const hit = items.filter((i) => !i.separator && !i.heading && (i.always || fold(i.label).includes(n)));
  return [...hit.filter((i) => fold(i.label).startsWith(n)), ...hit.filter((i) => !fold(i.label).startsWith(n))];
}

export function Row({ item, id, on, setRef, onHover, onPick }) {
  if (item.separator) return <div role="separator" className="dq-am__sep" />;
  if (item.heading) return <div role="presentation" className="dq-am__head">{item.heading}</div>;
  const role = item.box ? 'menuitemcheckbox' : item.checked !== undefined ? 'menuitemradio' : 'menuitem';
  const mark = item.box ? <span className={cx('dq-am__box', item.checked && 'is-on')} aria-hidden="true">{item.checked === 'mixed' ? <Icon name="minus" size={12} /> : item.checked ? <Icon name="check" size={12} /> : null}</span>
    : item.checked !== undefined ? <span className="dq-am__mark" aria-hidden="true">{item.checked && <Icon name="check" size={14} />}</span> : null;
  return (
    <div id={id} ref={setRef} role={role} tabIndex={-1} aria-checked={role === 'menuitem' ? undefined : item.checked === 'mixed' ? 'mixed' : !!item.checked}
      aria-disabled={item.disabled || undefined} aria-haspopup={item.sub ? 'menu' : undefined} aria-keyshortcuts={item.shortcut ? item.shortcut.replace(/Mod/g, 'Control').replace(/ /g, ',') : undefined}
      title={item.disabled ? item.reason : undefined} onMouseMove={onHover} onClick={onPick}
      className={cx('dq-am__item', on && 'is-active', item.danger && 'is-danger', item.disabled && 'is-disabled')}>
      {mark}{item.lead || (item.swatch ? <i className="dq-am__dot" style={{ background: item.swatch }} /> : item.icon ? <Icon name={item.icon} /> : null)}
      <span className="dq-am__label">{item.label}</span>
      {item.hint && <span className="dq-am__rhint">{item.hint}</span>}
      {item.shortcut && <Kbd keys={item.shortcut} />}
      {item.sub && <Icon name="chevronRight" size={12} />}
    </div>
  );
}
