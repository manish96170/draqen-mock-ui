import { useMemo } from 'react';
import { ROLE_COLS, PERM_GROUPS, ROLE_VALUES, OVERRIDES } from '../../data/seeds/access.js';
import { usePersistentState } from '../../store/usePersistentState.js';

const serialize = (v, cols) => Object.entries(v).filter(([, x]) => x.state !== 'inherit').sort(([a], [b]) => a.localeCompare(b))
  .filter(([k]) => cols.some((c) => k.endsWith(`:${c.id}`))).map(([k, x]) => `${k} = ${x.state}${x.cond ? ` (${x.cond})` : ''}`).join('\n');

/** Draft/publish state for the roles matrix (published snapshot vs draft, clone, overrides). */
export function useRoleDraft() {
  const [published, setPublished] = usePersistentState('admin-roles.published', ROLE_VALUES);
  const [draft, setDraft] = usePersistentState('admin-roles.draft', ROLE_VALUES);
  const [cols, setCols] = usePersistentState('admin-roles.cols', ROLE_COLS);
  const [overrides, setOverrides] = usePersistentState('admin-roles.overrides', OVERRIDES);
  const changedKeys = useMemo(() => new Set([...new Set([...Object.keys(draft), ...Object.keys(published)])]
    .filter((k) => (draft[k]?.state || 'inherit') !== (published[k]?.state || 'inherit')
      || draft[k]?.cond !== published[k]?.cond)), [draft, published]);
  const setCells = (ids, col, state) => setDraft((d) => ({ ...d, ...Object.fromEntries(ids.map((i) => [`${i}:${col}`, { state, cond: d[`${i}:${col}`]?.cond }])) }));
  const clone = (fromId, name) => {
    const id = `custom_${cols.length}`;
    setCols((c) => [...c, { id, label: name, type: ROLE_COLS.find((r) => r.id === fromId)?.type || 'internal' }]);
    setDraft((d) => ({ ...d, ...Object.fromEntries(Object.entries(d).filter(([k]) => k.endsWith(`:${fromId}`)).map(([k, x]) => [k.replace(`:${fromId}`, `:${id}`), x])) }));
    return id;
  };
  return {
    cols, draft, overrides, changedKeys, groups: PERM_GROUPS, setCells, clone,
    addOverride: (o) => setOverrides((l) => [...l, { id: `o${l.length + 9}`, ...o }]),
    dirty: changedKeys.size > 0, before: serialize(published, cols), after: serialize(draft, cols),
    publish: () => setPublished(draft), discard: () => setDraft(published),
  };
}
