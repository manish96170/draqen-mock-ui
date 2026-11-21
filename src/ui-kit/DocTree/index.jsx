import { useMemo } from 'react';
import { Input } from '../Input/index.jsx';
import { EmptyState } from '../EmptyState/index.jsx';
import './styles.css';

/**
 * Grouped, searchable list of documents (hash links, no router dependency).
 * @param {{groups:{id:string,label:string,items:{id:string,title:string,hint?:string}[]}[], query:string, onQuery:(q:string)=>void, href:(item:any)=>string, label?:string}} props
 */
export function DocTree({ groups, query, onQuery, href, label = 'Documents' }) {
  const q = query.trim().toLowerCase();
  const shown = useMemo(() => groups.map((g) => ({ ...g, items: g.items.filter((i) => !q || `${i.title} ${i.hint || ''} ${i.id}`.toLowerCase().includes(q)) })).filter((g) => g.items.length), [groups, q]);
  return (
    <div className="dq-doctree">
      <Input type="search" aria-label={`Search ${label.toLowerCase()}`} placeholder={`Search ${label.toLowerCase()}…`} value={query} onChange={(e) => onQuery(e.target.value)} />
      {shown.length === 0 && <EmptyState title="No matching documents" />}
      {shown.map((g) => (
        <section key={g.id} className="dq-doctree__group" aria-labelledby={`dt-${g.id}`}>
          <h3 id={`dt-${g.id}`} className="dq-doctree__h">{g.label} <span className="dq-doctree__n dq-tabular">{g.items.length}</span></h3>
          <ul className="dq-doctree__list">
            {g.items.map((i) => (
              <li key={i.id}><a className="dq-doctree__a" href={href(i)}><span>{i.title}</span>{i.hint && <span className="dq-doctree__hint">{i.hint}</span>}</a></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
