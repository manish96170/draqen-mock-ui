import { useMemo } from 'react';
import { PeekPanel } from '../../ui-kit/PeekPanel/index.jsx';
import { FacetPanel } from '../../ui-kit/FacetPanel/index.jsx';
import { FACETS, computeFacet } from '../../store/facets.js';

/** View details side panel (F07b): the facet breakdown. Same component as the Insights placement. */
export default function FacetSide({ issues, lk, onSee, onClose }) {
  const results = useMemo(() => FACETS.map(([id]) => computeFacet(issues, id, lk)), [issues, lk]);
  return (
    <PeekPanel title="Details" onClose={onClose} width={360}>
      <div style={{ padding: 16 }}><FacetPanel facets={FACETS} results={results} onSee={onSee} /></div>
    </PeekPanel>
  );
}
