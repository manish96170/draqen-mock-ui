import { lazy, Suspense, useState } from 'react';

const ActionMenu = lazy(() => import('../ui-kit/ActionMenu/index.jsx').then((m) => ({ default: m.ActionMenu })));

/** Right-click (or "more" button) menu whose code loads on first use. `items` may contain submenus: [{id,label,sub:{items}}]. */
export function LazyActionMenu({ items, label, children }) {
  const [at, setAt] = useState(null);
  const open = (e) => { e.preventDefault(); e.stopPropagation(); const kb = e.button === 0 && !e.clientX && !e.clientY; setAt(kb ? { rect: e.currentTarget.getBoundingClientRect() } : { x: e.clientX, y: e.clientY }); };
  return (
    <div onContextMenu={open} style={{ display: 'contents' }}>
      {children({ openFrom: (el) => setAt({ rect: el.getBoundingClientRect() }) })}
      {at && <Suspense fallback={null}><ActionMenu open anchor={at} label={label} spec={{ items, filter: false, placeholder: label }} onClose={() => setAt(null)} /></Suspense>}
    </div>
  );
}
