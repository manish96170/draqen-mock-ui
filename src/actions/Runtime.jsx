import { lazy, Suspense, useEffect, useState } from 'react';
import { GatePromptDialog } from '../ui-kit/GatePromptDialog/index.jsx';
import { patchMany } from '../store/menuThunks.js';
import { useRuntime } from './useRuntime.js';
import { runAction } from './runAction.js';
import MenuHost from './MenuHost.jsx';

const Dialogs = lazy(() => import('./dialogs/index.jsx'));

/** Lazy runtime of the issue menu: owns the open menu, the open dialog and the bulk gate prompt. Mounted on the first request (menu, key action or dialog). */
export default function Runtime({ req }) {
  const [menu, setMenu] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [gate, setGate] = useState(null);
  const [more, setMore] = useState({});
  const [busy, setBusy] = useState(false);
  const rt = useRuntime({ setDialog, closeMenu: () => setMenu(null), setGate, setMore: (k) => setMore((m) => ({ ...m, [k]: true })), openSub: (id) => setMenu({ ids: rt.cmdIds, surface: 'command', sub: id, anchor: { x: innerWidth / 3, y: 120 } }), extra: { groupIds: req.groupIds || req.extra?.groupIds } });
  const data = dialog ? rt.buildData() : null;
  rt.cmdIds = req.ids;
  useEffect(() => {
    if (req.type === 'menu') { setMore({}); setMenu(req); }
    else if (req.type === 'run') runAction(rt, req.id, req.ids, req.extra);
    else if (req.type === 'dialog') setDialog({ type: req.kind, ids: req.ids, ...req.payload });
  }, [req.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => {
    setMenu(null);
    if (rt.session.size) { const before = [...rt.session].map(([id, labelIds]) => ({ id, patch: { labelIds } })); rt.session.clear(); rt.toast.push({ title: 'Labels updated', undo: () => rt.dispatch(patchMany(before)) }); }
  };
  const submitGate = async (notes) => {
    setBusy(true);
    try { await rt.dispatch(patchMany(gate.items.map((x) => ({ id: x.id, patch: { ...x.patch, resolution: notes } })))); } catch (e) { rt.toast.push({ title: e.message, kind: 'error' }); }
    setBusy(false); setGate(null);
  };
  return (
    <>
      {menu && <MenuHost menu={menu} rt={rt} onClose={close} more={more} />}
      {dialog && data && <Suspense fallback={null}><Dialogs d={dialog} rt={rt} data={data} onClose={() => setDialog(null)} /></Suspense>}
      <GatePromptDialog {...rt.gate} />
      <GatePromptDialog open={!!gate} message={gate?.message} busy={busy} title="Resolution required" cancelLabel="Cancel" onClose={() => setGate(null)} onSubmit={submitGate} />
    </>
  );
}
