import { useEffect, useMemo, useRef, useState } from 'react';
import { FloatingPortal } from '@floating-ui/react';
import { useLayerRoot } from '../_core/layers.jsx';
import { Panel } from './Panel.jsx';
import './styles.css';

export { filterItems } from './rows.jsx';

/**
 * Cascading action menu (kit): filter box, submenus, checkmarks, multi-select, number keys, aria-live announcements. Positioned at a point ({x,y}) or beside a rect ({rect}).
 * `spec` = {items, placeholder?, hint?, numberKeys?} for the root level; `onClose` is called once everything should close. Focus returns to the opener.
 * @param {{open:boolean, anchor:{x?:number,y?:number,rect?:DOMRect|{left:number,top:number,right:number,bottom:number,width:number,height:number}}, spec:any, label:string, onClose:()=>void}} props
 */
export function ActionMenu({ open, anchor, spec, label, onClose }) {
  const root = useLayerRoot();
  const [msg, setMsg] = useState('');
  const opener = useRef(null);
  if (open && !opener.current) opener.current = document.activeElement;
  useEffect(() => {
    if (!open) return undefined;
    return () => { const el = opener.current; opener.current = null; setTimeout(() => el?.isConnected && el.focus?.({ preventScroll: true }), 0); };
  }, [open]);
  const reference = useMemo(() => {
    const r = anchor?.rect;
    const rect = r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : { left: anchor?.x || 0, top: anchor?.y || 0, right: anchor?.x || 0, bottom: anchor?.y || 0, width: 0, height: 0 };
    return { getBoundingClientRect: () => ({ ...rect, x: rect.left, y: rect.top }) };
  }, [anchor]);
  if (!open) return null;
  return (
    <FloatingPortal root={root}>
      <div className="dq-am__scrim" onMouseDown={onClose} onContextMenu={(e) => { e.preventDefault(); onClose(); }} />
      <Panel spec={spec} reference={reference} label={label} onClose={onClose} onAnnounce={setMsg} />
      <div className="dq-vh" role="status" aria-live="polite">{msg}</div>
    </FloatingPortal>
  );
}
