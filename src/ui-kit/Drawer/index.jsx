import { useId } from 'react';
import { FloatingPortal, FloatingFocusManager, FloatingOverlay, useFloating, useDismiss, useRole, useInteractions } from '@floating-ui/react';
import { useLayerRoot } from '../_core/layers.jsx';
import { useReturnFocus } from '../_core/useReturnFocus.js';
import { IconButton } from '../IconButton/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/** Modal side sheet (end edge) or bottom sheet (`placement="bottom"`, used for filters on phones). */
export function Drawer({ open, onClose, title, width = 420, placement = 'end', children, footer, closeLabel }) {
  const L = useKitLabels();
  closeLabel ??= L.close;
  const root = useLayerRoot();
  useReturnFocus(open, root);
  const tid = useId();
  const { refs, context } = useFloating({ open, onOpenChange: (o) => !o && onClose() });
  const { getFloatingProps } = useInteractions([useDismiss(context), useRole(context, { role: 'dialog' })]);
  if (!open) return null;
  return (
    <FloatingPortal root={root}>
      <FloatingOverlay lockScroll className={`dq-drawer__scrim dq-drawer__scrim--${placement}`}>
        <FloatingFocusManager context={context} returnFocus={false}>
          <aside ref={refs.setFloating} className={`dq-drawer dq-drawer--${placement}`} style={placement === 'bottom' ? undefined : { width }} aria-labelledby={tid} aria-modal="true" {...getFloatingProps()}>
            <header className="dq-drawer__head"><h2 id={tid}>{title}</h2><IconButton icon="x" label={closeLabel} size="sm" onClick={onClose} /></header>
            <div className="dq-drawer__body">{children}</div>
            {footer && <footer className="dq-drawer__foot">{footer}</footer>}
          </aside>
        </FloatingFocusManager>
      </FloatingOverlay>
    </FloatingPortal>
  );
}
