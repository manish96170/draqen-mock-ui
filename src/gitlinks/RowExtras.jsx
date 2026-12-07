import { createContext, useContext, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Dialog } from '../ui-kit/Dialog/index.jsx';
import { useReviews } from '../store/useReviews.js';
import { personaById } from '../personas/index.js';
import { prChipMap, showPrChip } from '../store/prChip.js';
import REVIEWS from '../data/seeds/reviews.js';
import { PrLinks } from './PrLinks.jsx';

const Ctx = createContext({ chips: new Map(), releaseOf: {}, props: [], open: () => {} });

/** Per-issue chip data and the Git links dialog for the rows and cards of a list page. `releases` = planning releases, `releaseIds` = release id to issue ids. */
export function RowExtrasProvider({ children, releases = [], releaseIds = {}, props = [] }) {
  const rv = useReviews();
  const me = personaById(useSelector((s) => s.settings.persona)).memberId;
  const [key, setKey] = useState(null);
  const chips = useMemo(() => prChipMap(rv.prs, REVIEWS.repos, me), [rv.prs, me]);
  const releaseOf = useMemo(() => {
    const m = {};
    for (const r of releases) for (const id of releaseIds[r.id] || []) m[id] ||= r.name;
    return m;
  }, [releases, releaseIds]);
  const value = useMemo(() => ({ chips, releaseOf, props, open: setKey }), [chips, releaseOf, props]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <Dialog open={!!key} onClose={() => setKey(null)} title={`Git links: ${key}`} size="md">{key && <PrLinks issueKey={key} />}</Dialog>
    </Ctx.Provider>
  );
}

/** `{prCount, onPrs, prsOn, releaseOf}` for a row or card of an issue. */
export function useRowExtras(issueKey) {
  const c = useContext(Ctx);
  const info = c.chips.get(issueKey);
  return { prCount: c.props.includes('prs') && showPrChip(info) ? info.count : 0, onPrs: () => c.open(issueKey), releaseOf: c.releaseOf };
}
