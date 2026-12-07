import { useId } from 'react';
import { FloatingPortal, FloatingFocusManager, FloatingOverlay, useFloating, useDismiss, useRole, useInteractions } from '@floating-ui/react';
import { useLayerRoot } from '../_core/layers.jsx';
import { useReturnFocus } from '../_core/useReturnFocus.js';
import { IconButton } from '../IconButton/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Modal dialog: focus trap, Esc, scrim click, aria-modal.
 * @param {{open:boolean,onClose:()=>void,title:string,description?:string,footer?:any,size?:'sm'|'md'|'lg',children?:any,closeLabel?:string,dismissible?:boolean}} props (`dismissible={false}`: no close button, Esc or scrim click; the user must choose an option in the footer)
 */
export function Dialog({ open, onClose, title, description, footer, size = 'md', children, closeLabel, bare, className = '', dismissible = true }) {
  const L = useKitLabels();
  closeLabel ??= L.close;
  const root = useLayerRoot();
  const tid = useId();
  useReturnFocus(open, root);
  const { refs, context } = useFloating({ open, onOpenChange: (o) => !o && onClose() });
  const { getFloatingProps } = useInteractions([useDismiss(context, { enabled: dismissible, outsidePress: true }), useRole(context, { role: 'dialog' })]);
  if (!open) return null;
  return (
    <FloatingPortal root={root}>
      <FloatingOverlay lockScroll className="dq-dialog__scrim">
        <FloatingFocusManager context={context} returnFocus={false}>
          <div ref={refs.setFloating} className={`dq-dialog dq-dialog--${size} ${bare ? 'dq-dialog--bare' : ''} ${className}`} aria-labelledby={bare ? undefined : tid} aria-label={bare ? title : undefined} aria-modal="true" {...getFloatingProps()}>
            {!bare && (
              <header className="dq-dialog__head">
                <h2 id={tid} className="dq-dialog__title">{title}</h2>
                {dismissible && <IconButton icon="x" label={closeLabel} size="sm" onClick={onClose} />}
              </header>
            )}
            {description && <p className="dq-dialog__desc">{description}</p>}
            <div className={bare ? 'dq-dialog__bare' : 'dq-dialog__body'}>{children}</div>
            {footer && <footer className="dq-dialog__foot">{footer}</footer>}
          </div>
        </FloatingFocusManager>
      </FloatingOverlay>
    </FloatingPortal>
  );
}
