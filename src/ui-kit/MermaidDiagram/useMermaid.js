import { useEffect, useState } from 'react';

let lib, queue = Promise.resolve(), lastTheme;
const load = () => (lib ||= import('mermaid').then((m) => m.default));

/** Serialise renders (mermaid keeps global state) and re-initialise when the theme changes. */
function render(id, source, dark) {
  const run = async () => {
    const mermaid = await load();
    if (lastTheme !== dark) {
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', layout: 'dagre', state: { layout: 'dagre' }, class: { layout: 'dagre' }, theme: dark ? 'dark' : 'default', themeVariables: dark ? { edgeLabelBackground: '#1b1d21', textColor: '#e6e7ea' } : {}, flowchart: { useMaxWidth: false }, sequence: { useMaxWidth: false }, er: { useMaxWidth: false } });
      lastTheme = dark;
    }
    return mermaid.render(id, source);
  };
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p;
}

/** Follow the nearest `.dq-root[data-theme]` (falls back to prefers-color-scheme). */
export function useIsDark(ref) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = ref.current?.closest('[data-theme]');
    const read = () => setDark((root ? root.dataset.theme : document.documentElement.dataset.theme) === 'dark');
    read();
    if (!root) return undefined;
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, [ref]);
  return dark;
}

let seq = 0;
/** @returns {{svg:string, error:string, loading:boolean}} */
export function useMermaidSvg(source, dark, enabled = true) {
  const [state, setState] = useState({ svg: '', error: '', loading: true });
  useEffect(() => {
    if (!enabled) return undefined;
    let live = true;
    render(`mmd-${++seq}`, source, dark)
      .then((r) => live && setState({ svg: r.svg, error: '', loading: false }))
      .catch((e) => { document.querySelectorAll('[id^="dmmd-"]').forEach((n) => n.remove()); if (live) setState({ svg: '', error: String(e?.message || e), loading: false }); });
    return () => { live = false; };
  }, [source, dark, enabled]);
  return state;
}
