import { useMemo } from 'react';
import { usePersistentState } from './usePersistentState.js';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useIssueInfo } from './useIssueInfo.js';
import REVIEWS_SEED from '../data/seeds/reviews.js';
import { DEFAULT_RULES } from '../ui-kit/AttrRules/defaults.js';

/** reviews.mode per workspace / team / project: off | list | full | full_ai (resolution: project > team > workspace). */
const DEFAULTS = { workspace: 'list', teams: { 't-eng': 'full_ai', 't-ops': 'full', 't-sup': 'off' }, projects: {} };

export function useReviewModeConfig() {
  const [cfg, setCfg] = usePersistentState('reviews.mode', DEFAULTS);
  return { cfg, setWorkspace: (m) => setCfg({ ...cfg, workspace: m }), setTeam: (id, m) => setCfg({ ...cfg, teams: m ? { ...cfg.teams, [id]: m } : Object.fromEntries(Object.entries(cfg.teams).filter(([k]) => k !== id)) }),
    setProject: (id, m) => setCfg({ ...cfg, projects: m ? { ...cfg.projects, [id]: m } : Object.fromEntries(Object.entries(cfg.projects).filter(([k]) => k !== id)) }) };
}

/** Effective mode: { mode, source: 'project'|'team'|'workspace', capped } (capped = plan lacks full reviews, so full / full_ai degrade to list). */
export function resolveMode(cfg, teamId, projectId, fullEntitled = true) {
  const source = cfg.projects[projectId] ? 'project' : cfg.teams[teamId] ? 'team' : 'workspace';
  const raw = source === 'project' ? cfg.projects[projectId] : source === 'team' ? cfg.teams[teamId] : cfg.workspace;
  const capped = !fullEntitled && (raw === 'full' || raw === 'full_ai');
  return { mode: capped ? 'list' : raw, raw, source, capped };
}

export function useReviewMode(teamId, projectId) {
  const { cfg } = useReviewModeConfig();
  const { entitled } = useCapabilities();
  const full = entitled('reviews_full');
  return useMemo(() => resolveMode(cfg, teamId, projectId, full), [cfg, teamId, projectId, full]);
}

/** Per-repo review settings (persisted overlay on the seed): code access opt-in, AI consent, merge from Draqen, `.gitattributes` category rules. */
export function useRepos() {
  const [over, setOver] = usePersistentState('reviews.repos', {});
  const repos = useMemo(() => REVIEWS_SEED.repos.map((r) => {
    const o = typeof over[r.id] === 'boolean' ? { codeAccess: over[r.id] } : over[r.id] || {};
    return { ...r, ...o, attrs: o.attrs ?? DEFAULT_RULES };
  }), [over]);
  const set = (id, patch) => setOver((cur) => ({ ...cur, [id]: { ...(typeof cur[id] === 'object' ? cur[id] : {}), ...patch } }));
  return { repos, set, setAccess: (id, v) => set(id, { codeAccess: v }), refreshAttrs: (id) => set(id, { attrsFetchedAt: new Date().toISOString() }) };
}

/** Effective mode of one PR: the project of its linked issue wins over the team, then the workspace. */
export function usePrMode(pr) {
  const info = useIssueInfo(pr?.issueKey);
  return useReviewMode(info?.teamId || pr?.teamId, info?.projectId);
}
