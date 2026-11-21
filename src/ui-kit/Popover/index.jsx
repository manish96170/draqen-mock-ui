import { cloneElement } from 'react';
import { useFloating, autoUpdate, offset, flip, shift, size, useClick, useDismiss, useRole, useInteractions, FloatingPortal, FloatingFocusManager, useMergeRefs } from '@floating-ui/react';
import { useLayerRoot } from '../_core/layers.jsx';
import { useControllable } from '../_core/useControllable.js';
import './styles.css';

/**
 * Anchored popover. `trigger` is one element (ref + aria props are merged in).
 * @param {{trigger:any, open?:boolean, onOpenChange?:(o:boolean)=>void, placement?:string, label?:string, matchWidth?:boolean, modal?:boolean, initialFocus?:number, children:any}} props
 */
export function Popover({ trigger, open: openProp, onOpenChange, placement = 'bottom-start', label, matchWidth, role = 'dialog', initialFocus = 0, children, className }) {
  const [open, setOpen] = useControllable(openProp, false, onOpenChange);
  const root = useLayerRoot();
  const { refs, floatingStyles, context } = useFloating({
    open, onOpenChange: setOpen, placement, whileElementsMounted: autoUpdate,
    middleware: [offset(4), flip({ padding: 8 }), shift({ padding: 8 }),
      size({ padding: 8, apply({ rects, elements, availableHeight }) {
        elements.floating.style.maxHeight = `${Math.max(160, availableHeight)}px`;
        if (matchWidth) elements.floating.style.minWidth = `${rects.reference.width}px`;
      } })],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([useClick(context), useDismiss(context), useRole(context, { role })]);
  const ref = useMergeRefs([refs.setReference, trigger.props.ref]);
  return (
    <>
      {cloneElement(trigger, { ref, ...getReferenceProps(trigger.props), role: trigger.props.role, 'aria-expanded': open })}
      {open && (
        <FloatingPortal root={root}>
          <FloatingFocusManager context={context} modal={false} initialFocus={initialFocus} returnFocus>
            <div ref={refs.setFloating} style={floatingStyles} className={`dq-popover ${className || ''}`} aria-label={label} {...getFloatingProps()}>
              {typeof children === 'function' ? children({ close: () => setOpen(false) }) : children}
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}
