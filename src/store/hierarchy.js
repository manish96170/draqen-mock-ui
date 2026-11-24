/**
 * Work hierarchy rules (ADR-015): Initiative > Project > Epic > Issue > Sub-issue, every level above Issue optional.
 * Pure functions over issue rows `{id, teamId, typeId, parentId, projectId}`; the mock UI and the tests share them.
 */
export const DEFAULT_MAX_DEPTH = 5;
export const EPIC_TYPE = 'ty-epic';

export const isEpic = (i) => i?.typeId === EPIC_TYPE;
export const byIdMap = (issues) => new Map(issues.map((i) => [i.id, i]));

/** Ancestors from the parent up to the root (stops on a cycle or after 10 hops, like the `issues_parent_guard` trigger). */
export function ancestors(issue, byId) {
  const out = [];
  let cur = issue;
  while (cur?.parentId && out.length < 10) { cur = byId.get(cur.parentId); if (!cur || out.includes(cur)) break; out.push(cur); }
  return out;
}

/** The epic above an issue (its parent, or an ancestor of a sub-issue); null when there is none. An epic itself has no epic. */
export const epicOf = (issue, byId) => (isEpic(issue) ? null : ancestors(issue, byId).find(isEpic) || null);

/** Depth counts the epic: epic 0, issue 1, sub-issue 2, sub-sub-issue 3. */
export const depthOf = (issue, byId) => (isEpic(issue) ? 0 : ancestors(issue, byId).length + (epicOf(issue, byId) ? 0 : 1));

/** Guard for `parent_id` (R7): same team, no cycle, an epic has no parent, depth cap. */
export function checkParent(child, parent, byId, { maxDepth = DEFAULT_MAX_DEPTH } = {}) {
  if (!parent) return { ok: true };
  if (parent.id === child.id || ancestors(parent, byId).some((a) => a.id === child.id)) return { ok: false, code: 'parent_cycle', message: 'An issue cannot be its own ancestor.' };
  if (parent.teamId !== child.teamId) return { ok: false, code: 'parent_cross_team', message: 'Parent and child must be in the same team. Put cross-team work in a project.' };
  if (isEpic(child)) return { ok: false, code: 'epic_has_no_parent', message: 'An epic cannot have a parent. Link it to a project instead.' };
  if (depthOf(parent, byId) + 1 > maxDepth) return { ok: false, code: 'depth_exceeded', message: `Sub-issues nest at most ${maxDepth} levels (setting issues.max_sub_issue_depth).` };
  return { ok: true };
}

/** Setting an epic as parent: copy the epic's project once when the issue has none (R3); afterwards project_id is an ordinary field. */
export function setEpicPatch(issue, epic) {
  const copied = !issue.projectId && !!epic.projectId;
  return { patch: { parentId: epic.id, ...(copied ? { projectId: epic.projectId } : {}) }, copiedProject: copied };
}

/** A sub-issue always has a parent: creation without one is refused. */
export const subIssueError = (form) => (form.asSubIssue && !form.parentId ? { code: 'parent_required', message: 'A sub-issue needs a parent issue. Pick one, or create a normal issue.' } : null);

/** Epics are switched on per team (team_issue_types); a team that has none sees no epic field unless the issue already has an epic. */
export const epicsOn = (team, settings) => !!team && (settings.epicTeams || []).includes(team.key);

/** Moves between teams (R8): the issue moves with its descendants, the parent link is cleared when the parent stays behind, the project is kept, the cycle is cleared. */
export function movePlan(issue, targetTeamId, issues) {
  const kids = (id) => issues.filter((x) => x.parentId === id);
  const family = []; const walk = (i) => { family.push(i); kids(i.id).forEach(walk); };
  walk(issue);
  return family.map((x) => ({ id: x.id, patch: { teamId: targetTeamId, cycleId: null, ...(x.id === issue.id && x.parentId ? { parentId: null } : {}) } }));
}

/** Category of the project status used to colour and count projects (statuses are category-based, ui/planning.md 4a.2). */
export const PROJECT_CATEGORIES = ['backlog', 'planned', 'started', 'completed', 'canceled'];
