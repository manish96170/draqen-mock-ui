import { memo } from 'react';
import { Icon } from '../Icon/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

/** Wraps case-insensitive matches of `terms` in <mark>. */
export function Highlight({ text = '', terms = [] }) {
  const ts = terms.filter(Boolean).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!ts.length) return text;
  const re = new RegExp(`(${ts.join('|')})`, 'ig');
  return text.split(re).map((p, i) => (i % 2 ? <mark key={i} className="dq-hl">{p}</mark> : p));
}

/**
 * Search result row for any entity type with a highlighted snippet. Store-free.
 * @param {{id:string, icon?:any, kind?:string, title:string, snippet?:string, terms?:string[], meta?:any, trailing?:any, active?:boolean, onOpen?:(id:string)=>void}} props
 */
export const SearchResultRow = memo(function SearchResultRow({ id, icon, kind = 'issue', title, snippet, terms = [], meta, trailing, active, onOpen }) {
  return (
    <div className={cx('dq-srow', active && 'is-active')} onClick={() => onOpen?.(id)} data-rid={id}>
      <span className="dq-srow__icon">{typeof icon === 'string' ? <Icon name={icon} size={16} /> : icon}</span>
      <span className="dq-srow__main">
        <span className="dq-srow__title" data-kind={kind}><Highlight text={title} terms={terms} /></span>
        {snippet && <span className="dq-srow__snip"><Highlight text={snippet} terms={terms} /></span>}
      </span>
      {meta && <span className="dq-srow__meta">{meta}</span>}
      {trailing}
    </div>
  );
});
