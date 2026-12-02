import { createContext, lazy, Suspense, useContext, useMemo, useRef, useState } from 'react';

const Runtime = lazy(() => import('./Runtime.jsx'));
const Ctx = createContext(null);
const NOOP = { openMenu() {}, run() {}, dialog() {} };
/** `const { openMenu, run, dialog } = useIssueMenu()`: the one entry to the issue menu, its direct actions and its dialogs. The menu code is a lazy chunk. */
export const useIssueMenu = () => useContext(Ctx) || NOOP;

/**
 * Host of the issue menu. Requests: openMenu({ids, surface, anchor:{x,y}|{rect}, sub?, opts?, groupIds?}), run(actionId, ids, extra?), dialog(kind, ids, payload?).
 * Nothing loads until the first request, so the first-load bundle only carries this file.
 */
export function IssueActionsProvider({ children }) {
  const [req, setReq] = useState(null);
  const seq = useRef(0);
  const api = useMemo(() => ({
    openMenu: (m) => setReq({ type: 'menu', ...m, n: ++seq.current }),
    run: (id, ids, extra) => setReq({ type: 'run', id, ids, extra, n: ++seq.current }),
    dialog: (kind, ids, payload) => setReq({ type: 'dialog', kind, ids, payload, n: ++seq.current }),
  }), []);
  return <Ctx.Provider value={api}>{children}{req && <Suspense fallback={null}><Runtime req={req} /></Suspense>}</Ctx.Provider>;
}
