import { sel } from '../store/selectors.js';
import { personaById } from '../personas/index.js';
import { structureNow } from '../store/structure.js';
import { loadPersisted } from '../store/usePersistentState.js';
import { makeCtx } from './ctx.js';

/** Data lists of the menu context, read from a store state. */
export const dataFrom = (s) => ({ teams: sel.teams.selectAll(s), statuses: sel.statuses.selectAll(s), members: sel.members.selectAll(s), labels: sel.labels.selectAll(s), projects: sel.projects.selectAll(s),
  cycles: sel.cycles.selectAll(s), types: sel.issueTypes.selectAll(s), customers: sel.customers.selectAll(s), issues: sel.issues.selectAll(s), subscribers: s.personal.subscribers || {} });

/** Menu context for `ids` from the current store state, persona and capability bridge. */
export function ctxFromState(s, caps, ids, surface, opts = {}) {
  const persona = personaById(s.settings.persona);
  const member = persona.memberId ? s.members.entities[persona.memberId] : null;
  const host = loadPersisted('host', {});
  const st = structureNow().settings;
  return makeCtx({ surface, issues: ids.map((id) => s.issues.entities[id]).filter(Boolean), data: dataFrom(s), personal: s.personal, can: caps.can, entitled: caps.entitled,
    persona: { kind: persona.kind, memberId: persona.memberId, teamCount: member?.teamIds.length || 0 }, opts: { epicTeams: st.epicTeams, maxDepth: st.maxSubIssueDepth || 5, desktopLinkTemplate: host.desktopLinkTemplate || '', ...opts } });
}
