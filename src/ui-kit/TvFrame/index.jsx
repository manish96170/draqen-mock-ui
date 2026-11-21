import { useEffect, useState } from 'react';
import { IconButton } from '../IconButton/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * TV mode: fixed full-viewport frame, large type, no chrome. Rotates `pages` (nodes) every `seconds`; Esc or the close button exits.
 * @param {{pages:{id:string,title:string,node:any}[], seconds?:number, onExit:()=>void, exitLabel?:string}} props
 */
export function TvFrame({ pages, seconds = 30, onExit, exitLabel }) {
  const L = useKitLabels();
  exitLabel ??= L.exit_tv;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (pages.length < 2) return undefined;
    const id = setInterval(() => setI((n) => (n + 1) % pages.length), seconds * 1000);
    return () => clearInterval(id);
  }, [pages.length, seconds]);
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onExit();
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onExit]);
  const p = pages[i % pages.length];
  return (
    <div className="dq-tv" role="region" aria-label={`TV mode: ${p.title}`}>
      <header className="dq-tv__head"><h1>{p.title}</h1><span className="dq-tv__dots" aria-hidden="true">{pages.map((x, n) => <i key={x.id} className={n === i % pages.length ? 'is-on' : ''} />)}</span>
        <IconButton icon="x" label={exitLabel} onClick={onExit} /></header>
      <div className="dq-tv__body">{p.node}</div>
    </div>
  );
}
