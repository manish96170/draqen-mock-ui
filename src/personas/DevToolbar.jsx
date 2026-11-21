import { lazy, Suspense, useState } from 'react';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { useT } from '../i18n/index.jsx';
import './devtoolbar.css';

const DevPanel = lazy(() => import('./DevPanel.jsx'));

/** Floating review toolbar launcher; the panel (persona, plan, theme, ... Review hub) loads on first open to keep first-load JS small. */
export function DevToolbar() {
  const t = useT();
  const [open, setOpen] = useState(false);
  if (!open) return <div className="dq-dev dq-dev--closed"><IconButton icon="settings" label={t('shell.devtoolbar.open')} onClick={() => setOpen(true)} /></div>;
  return <Suspense fallback={<aside className="dq-dev" aria-busy="true" aria-label={t('shell.devtoolbar')} />}><DevPanel onClose={() => setOpen(false)} /></Suspense>;
}
