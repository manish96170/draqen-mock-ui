import { useEffect, useRef, useState } from 'react';
import { Banner } from '../Banner/index.jsx';
import { Button } from '../Button/index.jsx';
import { CodeBlock } from '../CodeBlock/index.jsx';
import { IconButton } from '../IconButton/index.jsx';
import { Skeleton } from '../Skeleton/index.jsx';
import { SafeHtml } from '../_core/SafeHtml.jsx';
import { useIsDark, useMermaidSvg } from './useMermaid.js';
import { usePanZoom } from './usePanZoom.js';
import './styles.css';

/**
 * Interactive Mermaid diagram. `mermaid` is imported lazily on first render. Drag to pan, ctrl+wheel / buttons / + - 0 keys to zoom,
 * fullscreen, copy source. On a syntax error the message and the source are shown instead.
 * @param {{source:string, label?:string}} props
 */
export function MermaidDiagram({ source, label = 'Diagram' }) {
  const root = useRef(null), view = useRef(null), content = useRef(null);
  const dark = useIsDark(root);
  const { svg, error, loading } = useMermaidSvg(source, dark);
  const { t, fit, zoom, reset, handlers } = usePanZoom(view, content, [svg]);
  const [copied, setCopied] = useState(false);
  const [full, setFull] = useState(false);
  const copy = () => navigator.clipboard?.writeText(source).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : root.current?.requestFullscreen?.());
  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  const status = error ? 'error' : loading ? 'loading' : 'ready';
  return (
    <figure ref={root} className="dq-mmd" data-status={status} data-full={full || undefined} aria-label={label}>
      <div className="dq-mmd__bar" role="toolbar" aria-label={`${label} controls`}>
        {status === 'ready' && <>
          <IconButton size="sm" icon="minus" label="Zoom out" onClick={() => zoom(1 / 1.2)} />
          <span className="dq-mmd__pct dq-tabular" aria-live="polite">{Math.round(t.k * 100)}%</span>
          <IconButton size="sm" icon="plus" label="Zoom in" onClick={() => zoom(1.2)} />
          <Button size="sm" variant="ghost" onClick={fit}>Fit</Button>
          <Button size="sm" variant="ghost" onClick={reset}>100%</Button>
        </>}
        <span className="dq-mmd__sp" />
        <Button size="sm" variant="ghost" onClick={copy}>{copied ? 'Copied' : 'Copy source'}</Button>
        <Button size="sm" variant="ghost" onClick={fullscreen}>{full ? 'Exit fullscreen' : 'Fullscreen'}</Button>
      </div>
      {loading && <Skeleton lines={4} height={14} />}
      {error && <><Banner tone="warning" title="Diagram could not be rendered">{error.split('\n')[0]}</Banner><CodeBlock code={source} label="Mermaid source" /></>}
      {svg && (
        <div ref={view} className="dq-mmd__view" tabIndex={0} role="img" aria-label={`${label} (drag to pan, plus and minus to zoom, zero to fit)`} {...handlers}>
          <SafeHtml svg innerRef={content} className="dq-mmd__canvas" style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.k})` }} html={svg} />
        </div>
      )}
    </figure>
  );
}
