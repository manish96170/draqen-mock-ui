import { Icon } from '../Icon/index.jsx';
import './styles.css';

/** Only https links are shown (F29 RULE-41); the host is the visible text and links are never fetched by Draqen. */
export const safePreviews = (links = []) => links.filter((l) => /^https:\/\//i.test(l.url)).slice(0, 10);
const host = (u) => { try { return new URL(u).host; } catch { return u; } };

/**
 * Preview deployment links of a pull request. `max` limits the row (list: 2); `compact` shows the label only.
 * @param {{links?:{url:string,label?:string}[], max?:number, compact?:boolean}} props
 */
export function PreviewLinks({ links, max = 10, compact }) {
  const all = safePreviews(links), shown = all.slice(0, max);
  if (!shown.length) return null;
  return (
    <span className="dq-prv" role="list" aria-label="Preview links">
      {shown.map((l) => <span key={l.url} role="listitem"><a className="dq-prv__a" href={l.url} target="_blank" rel="noreferrer noopener" title={host(l.url)}><Icon name="link" size={12} /> {compact ? l.label || 'Preview' : host(l.url)}</a></span>)}
      {all.length > shown.length && <span className="dq-prv__more">+{all.length - shown.length}</span>}
    </span>
  );
}
