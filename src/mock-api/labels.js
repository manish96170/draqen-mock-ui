import { mem, persist } from '../data/store.js';
import { call, guard } from './session.js';

const PALETTE = ['#E5484D', '#5E6AD2', '#0DA5C2', '#F76B15', '#8E4EC6', '#30A46C', '#D9960B'];
/** Create a label (atom label.create, mapped to planning.edit in the mock). A name clash returns the existing label (label_name_taken: select it). */
export const labelsApi = {
  create: ({ name }) => call(() => {
    guard('planning.edit');
    const clash = mem.labels.find((l) => l.name.toLowerCase() === name.trim().toLowerCase());
    if (clash) return { ...clash, existed: true };
    const n = Math.max(0, ...mem.labels.map((l) => Number(String(l.id).split('-').pop()) || 0)) + 1;
    const row = { id: `lb-${n}`, name: name.trim(), color: PALETTE[n % PALETTE.length] };
    mem.labels.push(row); persist('labels', row);
    return row;
  }),
};
