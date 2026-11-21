import { useMemo, useState } from 'react';
import { Icon } from '../Icon/index.jsx';
import { Button } from '../Button/index.jsx';
import { Skeleton } from '../Skeleton/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

const words = (s) => (s || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);

/** Rank articles by shared words with the query (title x3, tags x2, body x1). */
export function rankArticles(articles, query, max = 3) {
  const q = new Set(words(query));
  if (!q.size) return [];
  return articles.map((a) => {
    const score = words(a.title).filter((w) => q.has(w)).length * 3 + (a.tags || []).filter((w) => q.has(w.toLowerCase())).length * 2 + words(a.summary).filter((w) => q.has(w)).length;
    return { a, score };
  }).filter((x) => x.score > 0).sort((x, y) => y.score - x.score).slice(0, max).map((x) => x.a);
}

/**
 * Ticket-deflection panel: top articles for what the customer is typing. "This solved it" ends the flow.
 * @param {{articles:{id:string,title:string,summary?:string}[], query:string, onOpen?:(a:any)=>void, onSolved?:(a:any)=>void, loading?:boolean, labels?:Record<string,string>}} props
 */
export function ArticleSuggestions({ articles, query, onOpen, onSolved, loading, labels = {} }) {
  const [solved, setSolved] = useState(null);
  const items = useMemo(() => rankArticles(articles, query), [articles, query]);
  if (solved) return <div className="dq-sugg dq-sugg--done" role="status"><Icon name="check" /> {labels.solved || 'Glad that helped. No ticket was created.'}</div>;
  if (!loading && !items.length) return null;
  return (
    <aside className="dq-sugg" aria-label={labels.title || 'Suggested articles'}>
      <h3 className="dq-sugg__title"><Icon name="book" size={14} /> {labels.title || 'These articles might help'}</h3>
      {loading ? <Skeleton height={48} /> : (
        <ul className="dq-sugg__list">
          {items.map((a) => (
            <li key={a.id} className={cx('dq-sugg__item')}>
              <button type="button" className="dq-sugg__open" onClick={() => onOpen?.(a)}><strong>{a.title}</strong>{a.summary && <span>{a.summary}</span>}</button>
              <Button size="sm" onClick={() => { setSolved(a); onSolved?.(a); }}>{labels.solvedBtn || 'This solved it'}</Button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
