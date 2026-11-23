import { lazy, Suspense, useState } from 'react';

const Menu = lazy(() => import('../ui-kit/Menu/index.jsx').then((m) => ({ default: m.Menu })));

/**
 * Menu whose popover code (Floating UI) loads on the first click, so the shell's first-load JS stays under the budget.
 * `trigger(props)` renders the trigger button; until the first click it is a plain button.
 */
export function LazyMenu({ trigger, items, label, placement }) {
  const [armed, setArmed] = useState(false);
  const [open, setOpen] = useState(false);
  const plain = trigger({ onClick: () => { setArmed(true); setOpen(true); } });
  if (!armed) return plain;
  return <Suspense fallback={plain}><Menu trigger={trigger({})} items={items} label={label} placement={placement} open={open} onOpenChange={setOpen} /></Suspense>;
}
