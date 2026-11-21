import { useEffect, useState } from 'react';
import { printQuery } from '../../ui-kit/QueryEditor/index.jsx';

/** Local draft (filter AST, query text, display) over a saved view; save appends a version. */
export function useViewDraft(view, fields, commit, by) {
  const init = (v) => ({ filter: v?.filter || [], query: v?.query || printQuery(v?.filter || [], fields), display: v?.display, name: v?.name || '' });
  const [d, setD] = useState(() => init(view));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setD(init(view)); }, [view?.id]);
  const dirty = !!view && (JSON.stringify([d.filter, d.display, d.name]) !== JSON.stringify([view.filter, view.display, view.name]));
  return {
    d, dirty, patch: (p) => setD((x) => ({ ...x, ...p })),
    save: () => commit(view, { filter: d.filter, query: d.query, display: d.display, name: d.name }, by, d.name !== view.name ? 'Renamed' : 'Changed filter or display'),
    restore: (v) => { const s = v.snapshot || { filter: [], query: '' }; const next = { ...d, ...s }; setD(next); commit(view, { filter: next.filter, query: next.query, display: next.display }, by, `Restored v${v.n}`); },
    discard: () => setD(init(view)),
  };
}
