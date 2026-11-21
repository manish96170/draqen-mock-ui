import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MarkdownDoc } from '../MarkdownDoc/index.jsx';
import { Button } from '../Button/index.jsx';
import { cx } from '../_core/cx.js';
import { splitSections } from './sections.js';
import './styles.css';
export { isLargeDoc } from './sections.js';

const kb = (n) => `${Math.max(1, Math.round(n / 1024))} KB`;

/**
 * Very large markdown: sticky table of contents plus lazily rendered sections (a section is rendered when it nears the viewport or is picked in the table of contents).
 * @param {{source:string, label?:string, onLink?:(href:string)=>boolean|void}} props
 */
export function LargeDoc({ source, label, onLink }) {
  const sections = useMemo(() => splitSections(source), [source]);
  const [shown, setShown] = useState(() => new Set([0, 1]));
  const [current, setCurrent] = useState(0);
  const refs = useRef(new Map());
  const add = useCallback((ids) => setShown((s) => (ids.every((i) => s.has(i)) ? s : new Set([...s, ...ids]))), []);
  useEffect(() => {
    const io = new IntersectionObserver((es) => add(es.filter((e) => e.isIntersecting).map((e) => Number(e.target.dataset.sec))), { rootMargin: '700px 0px' });
    refs.current.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections, add]);
  const go = (i) => {
    add([i]); setCurrent(i);
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => refs.current.get(i)?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' }));
  };
  return (
    <div className="dq-ld">
      <nav className="dq-ld__toc" aria-label={`Contents of ${label || 'document'}`}>
        <p className="dq-ld__meta dq-tabular">{sections.length} sections · {kb(source.length)}</p>
        <ol className="dq-ld__list">
          {sections.map((s) => (
            <li key={s.id}>
              <button type="button" className={cx('dq-ld__item', current === s.id && 'is-current')} aria-current={current === s.id ? 'true' : undefined} onClick={() => go(s.id)}>
                <span className="dq-ld__t">{s.title}</span><span className="dq-ld__n dq-tabular">{kb(s.chars)}</span>
              </button>
            </li>
          ))}
        </ol>
        {shown.size < sections.length && <Button size="sm" variant="ghost" onClick={() => add(sections.map((s) => s.id))}>Render all sections</Button>}
      </nav>
      <div className="dq-ld__body">
        {sections.map((s) => (
          <section key={s.id} id={`dq-ld-${s.id}`} data-sec={s.id} ref={(el) => { if (el) refs.current.set(s.id, el); else refs.current.delete(s.id); }} className="dq-ld__sec" aria-label={s.title}
            style={shown.has(s.id) ? undefined : { minHeight: `${Math.min(40, 4 + s.chars / 900)}rem` }}>
            {shown.has(s.id) ? <MarkdownDoc source={s.text} label={s.title} onLink={onLink} /> : <p className="dq-ld__pending">{s.title} · {kb(s.chars)} (renders when scrolled into view)</p>}
          </section>
        ))}
      </div>
    </div>
  );
}
