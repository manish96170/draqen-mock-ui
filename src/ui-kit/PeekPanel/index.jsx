import { useEffect } from 'react';
import { IconButton } from '../IconButton/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/** Non-modal inline side panel (peek). Esc closes; focus stays with the list unless the user tabs in. */
export function PeekPanel({ title, onClose, onOpenFull, children, width = 460, closeLabel, openLabel, actions }) {
  const L = useKitLabels();
  closeLabel ??= L.close;
  openLabel ??= L.open_full;
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape' && !e.defaultPrevented) onClose?.(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <aside className="dq-peek" style={{ width }} aria-label={title}>
      <header className="dq-peek__head">
        <span className="dq-peek__title">{title}</span>
        {actions}
        {onOpenFull && <IconButton icon="expand" label={openLabel} size="sm" onClick={onOpenFull} />}
        <IconButton icon="x" label={closeLabel} size="sm" onClick={onClose} />
      </header>
      <div className="dq-peek__body">{children}</div>
    </aside>
  );
}
