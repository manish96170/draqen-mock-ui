import { cloneElement, useState } from 'react';
import { useFloating, autoUpdate, offset, flip, shift, useHover, useFocus, useDismiss, useRole, useInteractions, FloatingPortal, useMergeRefs } from '@floating-ui/react';
import { useLayerRoot } from '../_core/layers.jsx';
import { Kbd } from '../Kbd/index.jsx';
import './styles.css';

/** Tooltip around a single child element. */
export function Tooltip({ label, shortcut, placement = 'top', children }) {
  const [open, setOpen] = useState(false);
  const root = useLayerRoot();
  const { refs, floatingStyles, context } = useFloating({
    open, onOpenChange: setOpen, placement, whileElementsMounted: autoUpdate,
    middleware: [offset(6), flip(), shift({ padding: 8 })],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { move: false, delay: { open: 400, close: 0 } }), useFocus(context), useDismiss(context), useRole(context, { role: 'tooltip' }),
  ]);
  const ref = useMergeRefs([refs.setReference, children.props.ref]);
  return (
    <>
      {cloneElement(children, { ref, ...getReferenceProps(children.props) })}
      {open && (
        <FloatingPortal root={root}>
          <div ref={refs.setFloating} style={floatingStyles} className="dq-tooltip" {...getFloatingProps()}>
            {label}{shortcut && <Kbd keys={shortcut} />}
          </div>
        </FloatingPortal>
      )}
    </>
  );
}
