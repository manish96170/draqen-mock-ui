import { useEffect, useState } from 'react';
import { Prose } from '../Prose/index.jsx';
import { Skeleton } from '../Skeleton/index.jsx';
import { MermaidDiagram } from '../MermaidDiagram/index.jsx';
import { splitMarkdown } from './split.js';
import './styles.css';

/**
 * Renders markdown (headings, tables, lists, code, links) through the shared Prose styles; ```mermaid blocks become interactive diagrams.
 * `marked` is imported lazily. `onLink(href)` may return true to take over a relative link (e.g. open another doc in the app).
 * @param {{source:string, label?:string, onLink?:(href:string)=>boolean|void}} props
 */
export function MarkdownDoc({ source, label, onLink }) {
  const [parts, setParts] = useState(null);
  useEffect(() => {
    let live = true;
    import('marked').then(({ marked }) => { if (live) setParts(splitMarkdown(marked, source)); });
    return () => { live = false; };
  }, [source]);
  if (!parts) return <Skeleton lines={8} height={14} />;
  const click = (e) => {
    const a = e.target.closest?.('a[href]');
    const href = a?.getAttribute('href');
    if (href && !/^(#|[a-z]+:)/i.test(href) && onLink?.(href)) e.preventDefault();
  };
  return (
    <article className="dq-mdoc" aria-label={label} onClick={click}>
      {parts.map((p, i) => (p.mermaid
        ? <MermaidDiagram key={i} source={p.mermaid} label={`Diagram ${p.n}`} />
        : <Prose key={i} html={p.html} />))}
    </article>
  );
}
