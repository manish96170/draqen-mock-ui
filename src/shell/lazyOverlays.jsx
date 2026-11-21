import { lazy, Suspense, useEffect, useState } from 'react';

const loaders = {
  create: () => import('./CreateIssueDialog.jsx').then((m) => ({ default: m.CreateIssueDialog })),
  command: () => import('./CommandMenu.jsx').then((m) => ({ default: m.CommandMenu })),
  help: () => import('../keymap/ShortcutHelp.jsx').then((m) => ({ default: m.ShortcutHelp })),
};
const comps = Object.fromEntries(Object.entries(loaders).map(([k, l]) => [k, lazy(l)]));

/** Mount an overlay (dialog) chunk the first time it opens, keep it mounted afterwards; chunks are prefetched when the browser is idle. */
export function LazyOverlay({ name, open, ...props }) {
  const [seen, setSeen] = useState(open);
  useEffect(() => { if (open) setSeen(true); }, [open]);
  useEffect(() => {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2000));
    const id = idle(() => loaders[name]());
    return () => (window.cancelIdleCallback || clearTimeout)(id);
  }, [name]);
  if (!seen) return null;
  const C = comps[name];
  return <Suspense fallback={null}><C open={open} {...props} /></Suspense>;
}
