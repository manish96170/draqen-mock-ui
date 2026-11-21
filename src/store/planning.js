import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { useSelector } from 'react-redux';
import { sel } from './selectors.js';
import { genPlanning } from '../data/seeds/planning.js';
import { personaById } from '../personas/index.js';

let state = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const set = (next) => { state = next; emit(); };
const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
const KINDS = ['projects', 'cycles', 'releases', 'shares', 'deps'];

/** Mutations on the planning overlay (in-memory; reset on reload). */
export const planningActions = {
  patch: (kind, id, p) => set({ ...state, [kind]: state[kind].map((x) => (x.id === id ? { ...x, ...(typeof p === 'function' ? p(x) : p) } : x)) }),
  add: (kind, item) => set({ ...state, [kind]: [...state[kind], item] }),
  remove: (kind, id) => set({ ...state, [kind]: state[kind].filter((x) => x.id !== id) }),
};

/** Planning collections (projects, cycles, releases, roadmap shares) layered over the base seed, plus issue/team lookups. */
export function usePlanning() {
  const projects = useSelector(sel.projects.selectAll);
  const cycles = useSelector(sel.cycles.selectAll);
  const issues = useSelector(sel.issues.selectAll);
  const teams = useSelector(sel.teams.selectAll);
  const members = useSelector(sel.members.selectAll);
  const persona = personaById(useSelector((st) => st.settings.persona));
  const ready = projects.length > 0;
  useEffect(() => { if (ready && !state) set(genPlanning({ projects, cycles })); }, [ready, projects, cycles]);
  const s = useSyncExternalStore(subscribe, () => state);
  return useMemo(() => {
    const base = s || Object.fromEntries(KINDS.map((k) => [k, []]));
    const external = persona.kind !== 'staff';
    const visible = external ? base.projects.filter((p) => p.customerVisible && persona.customerId && p.orgIds.includes(persona.customerId)) : base.projects;
    return { ready: !!s, ...base, projects: visible, external, issues, teams, members, act: planningActions };
  }, [s, issues, teams, members, persona]);
}

/** Issues of a project / cycle / release with progress rollups (by count and by estimate). */
export const rollup = (list) => {
  const done = list.filter((i) => i.statusCategory === 'completed');
  const est = (a) => a.reduce((n, i) => n + (i.estimate || 1), 0);
  return { total: list.length, done: done.length, pct: list.length ? Math.round((done.length / list.length) * 100) : 0, points: est(list), donePoints: est(done) };
};

export const PROJECT_STATUSES = [
  { id: 'backlog', name: 'Backlog', category: 'backlog' }, { id: 'planned', name: 'Planned', category: 'unstarted' }, { id: 'started', name: 'Started', category: 'started' },
  { id: 'paused', name: 'Paused', category: 'unstarted', color: '#D9960B' }, { id: 'completed', name: 'Completed', category: 'completed' }, { id: 'canceled', name: 'Canceled', category: 'canceled' },
];
export const HEALTH_ORDER = ['on_track', 'at_risk', 'off_track'];

/** Issues fixed in a release (slot of the project's issues, minus those moved to the next release). */
export const releaseIssues = (rel, issues) => issues.filter((i) => (i.projectId === rel.projectId && i.number % rel.slots === rel.slot && !rel.moved.includes(i.id)) || (rel.extra || []).includes(i.id));
