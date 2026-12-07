import { useState } from 'react';
import { addSee, seeLeaf } from '../store/facets.js';

/** Transient "See issues" chips (F07b): ANDed with the view and the user's filters, never saved, cleared when the page unmounts. */
export function useSeeChips() {
  const [see, setSee] = useState([]);
  const add = (chip) => { const n = addSee(see, chip); if (n) setSee(n); return !!n; };
  const addMany = (chips) => { let n = see; for (const c of chips) { n = addSee(n, c); if (!n) return false; } setSee(n); return true; };
  const remove = (facet) => setSee((c) => c.filter((x) => x.facet !== facet));
  const leaves = see.map((c) => seeLeaf(c.facet, c.key, c.present, c.range));
  return { see, add, addMany, remove, leaves };
}
