import { useMemo } from 'react';
import { usePersistentState, loadPersisted } from './usePersistentState.js';
import SEED from '../data/seeds/structure.js';

/**
 * Work-structure state of the mock (initiatives, project statuses, labels, templates, update schedule, notification defaults,
 * epics-per-team and the initiatives workspace switch). One persisted object so "Reset data" restores the seed.
 */
const KEY = 'structure';
const seed = () => SEED;
/** A stored value may be partial (older shape, smoke seeds): missing keys come from the seed. */
const merge = (raw) => ({ ...seed(), ...raw, settings: { ...seed().settings, ...raw?.settings } });
export const useStructure = () => {
  const [raw, set] = usePersistentState(KEY, seed);
  const s = useMemo(() => merge(raw), [raw]);
  const patch = (p) => set((c) => { const m = merge(c); return { ...m, ...(typeof p === 'function' ? p(m) : p) }; });
  return { s, set, patch, setting: (p) => patch((c) => ({ settings: { ...c.settings, ...p } })) };
};

export const structureNow = () => merge(loadPersisted(KEY, seed));
export const initiativesEnabled = () => !!structureNow().settings.initiativesEnabled;
export const useInitiativesEnabled = () => !!useStructure().s.settings.initiativesEnabled;

/** Project statuses with their category (non-hook read: pages mount fresh after the admin edits them). */
export const getProjectStatuses = (all = false) => structureNow().projectStatuses.filter((x) => all || !x.archived);
export const categoryOf = (statusId) => getProjectStatuses(true).find((x) => x.id === statusId)?.category || 'backlog';

/** Next id with a prefix over a list. */
export const nextId = (prefix, list) => `${prefix}-${list.reduce((n, x) => Math.max(n, Number(String(x.id).split('-').pop()) || 0), 0) + 1}`;

/** StatusPicker draws issue-category icons: project category `planned` uses the `unstarted` icon. */
export const forPicker = (list) => list.map((s) => ({ ...s, category: s.category === 'planned' ? 'unstarted' : s.category }));
