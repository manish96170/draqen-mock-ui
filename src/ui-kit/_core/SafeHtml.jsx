import { useLayoutEffect, useRef } from 'react';

let loaded;
let pending;
/** The sanitiser is its own chunk (keeps first load small); once loaded, renders apply synchronously. */
const load = () => (pending ||= import('./sanitize.js').then((m) => { loaded = m; return m; }));

/** Renders untrusted HTML (or SVG with `svg`) through the sanitiser. The only place the kit turns a string into DOM. */
export function SafeHtml({ html, svg, as: Tag = 'div', innerRef, ...rest }) {
  const own = useRef(null);
  const ref = (node) => { own.current = node; if (typeof innerRef === 'function') innerRef(node); else if (innerRef) innerRef.current = node; };
  useLayoutEffect(() => {
    const el = own.current;
    if (loaded) { if (el) loaded.setSafeHtml(el, html, { svg }); return undefined; }
    let live = true;
    load().then((m) => { if (live && own.current) m.setSafeHtml(own.current, html, { svg }); });
    return () => { live = false; };
  }, [html, svg]);
  return <Tag ref={ref} {...rest} />;
}
