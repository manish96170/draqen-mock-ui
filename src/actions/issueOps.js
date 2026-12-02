import { checkParent, byIdMap, isEpic, movePlan, DEFAULT_MAX_DEPTH } from '../store/hierarchy.js';

/** Pure issue operations behind Make a copy, Convert to and Move to team (spec 4.7 to 4.9). Rows in, patches out; the UI and the tests share them. */
export const CLONE_DEFAULTS = { labels: true, project: true, cycle: false, assignees: false, dueDate: true, subIssues: false, attachments: false, comments: false, relation: true };
export const MAX_CLONE_SUBS = 50;

const teamStatuses = (statuses, team) => statuses.filter((s) => s.workflowId === team.workflowId).sort((a, b) => a.order - b.order);
/** The team's default status: first backlog or unstarted status, never a completed one. */
export const defaultStatus = (statuses, team) => { const l = teamStatuses(statuses, team); return l.find((s) => s.category === 'backlog') || l.find((s) => s.category === 'unstarted') || l[0]; };

/** Descendants of an issue, parents first. */
export function descendants(issue, all) {
  const out = [];
  const walk = (id) => all.filter((x) => x.parentId === id).forEach((c) => { out.push(c); walk(c.id); });
  walk(issue.id);
  return out;
}

/**
 * Clone plan. Returns {input, subs: [{input, parentSource}], skipped: {fields}, error?}. Options default to CLONE_DEFAULTS (spec 4.8).
 * Sub-issue inputs carry `parentSource` (the source parent id) so the caller maps it to the new id while creating.
 */
export function buildClone(src, options, { title, team, statuses, projects = [], all = [], cycles = [] }) {
  const o = { ...CLONE_DEFAULTS, ...options };
  const same = team.id === src.teamId;
  const skipped = { fields: 0 };
  const project = o.project && src.projectId ? projects.find((p) => p.id === src.projectId) : null;
  const projectOk = !project || !project.teamIds || project.teamIds.includes(team.id);
  if (project && !projectOk) skipped.fields++;
  if (o.cycle && src.cycleId && !same) skipped.fields++;
  const base = (x, sourceStatus) => ({
    description: x.description, typeId: x.typeId, priority: x.priority, estimate: x.estimate ?? null, teamId: team.id,
    labelIds: o.labels ? [...(x.labelIds || [])] : [], projectId: o.project && projectOk ? x.projectId : null,
    cycleId: o.cycle && same && cycles.some((c) => c.id === x.cycleId) ? x.cycleId : null, assigneeId: o.assignees ? x.assigneeId : null,
    dueDate: o.dueDate ? x.dueDate : null, statusId: sourceStatus.id, clonedFrom: x.id,
  });
  const st = defaultStatus(statuses, team);
  const input = { ...base(src, st), title: title?.trim() || `Copy of ${src.title}`, ...(o.relation ? { relations: [{ type: 'relates', id: src.id }] } : {}) };
  let subs = [];
  if (o.subIssues) {
    const kids = descendants(src, all);
    if (kids.length > MAX_CLONE_SUBS) return { input, subs, skipped, error: { code: 'limit_exceeded', message: `Copying more than ${MAX_CLONE_SUBS} sub-issues is not allowed (issues.clone.max_sub_issues).` } };
    subs = kids.map((k) => ({ input: { ...base(k, st), title: k.title }, parentSource: k.parentId, sourceId: k.id }));
  }
  return { input, subs, skipped };
}

/** Convert to: Sub-issue of, Epic, Issue. Returns {ok, patch} or {ok:false, message}. */
export function convertPatch(kind, issue, { parent, all = [], maxDepth = DEFAULT_MAX_DEPTH } = {}) {
  if (kind === 'subissue') {
    if (!parent) return { ok: false, message: 'Pick a parent issue.' };
    const r = checkParent(issue, parent, byIdMap(all), { maxDepth });
    return r.ok ? { ok: true, patch: { parentId: parent.id } } : { ok: false, message: r.message };
  }
  if (kind === 'epic') return isEpic(issue) ? { ok: false, message: 'Already an epic.' } : { ok: true, patch: { typeId: 'ty-epic', parentId: null } };
  if (kind === 'issue') return issue.parentId ? { ok: true, patch: { parentId: null } } : { ok: false, message: 'Not a sub-issue.' };
  return { ok: false, message: 'Unknown conversion.' };
}
/** Rows of the Convert to submenu that apply to this issue (spec 3.13). */
export const convertRows = (issue, { epicType, maxDepth }) => [
  { id: 'subissue', label: 'Sub-issue of...', show: !isEpic(issue) },
  { id: 'epic', label: 'Epic', show: !!epicType && !isEpic(issue) },
  { id: 'issue', label: 'Issue', show: !!issue.parentId },
  { id: 'template', label: 'Template...', show: true },
].filter((r) => r.show && (maxDepth ?? 1) > 0);

/** Same-category (then same-name) mapping of a status into another team's workflow; null when the target has no equivalent. */
export function mapStatus(status, targetTeam, statuses) {
  const list = teamStatuses(statuses, targetTeam);
  return list.find((s) => s.category === status.category && s.name === status.name) || list.find((s) => s.category === status.category) || null;
}

/** Move to team plan (spec 4.9): new keys from the target counter, status mapped by category then name, cycle cleared, parent cleared when it stays behind. */
export function movePreview(issue, target, { statuses, all }) {
  const family = movePlan(issue, target.id, all);
  let n = Math.max(0, ...all.filter((i) => i.teamId === target.id).map((i) => i.number));
  const patches = family.map(({ id, patch }) => {
    const x = all.find((i) => i.id === id);
    const mapped = mapStatus(statuses.find((s) => s.id === x.statusId) || {}, target, statuses);
    n += 1;
    return { id, mapped: !!mapped, patch: { ...patch, statusId: (mapped || defaultStatus(statuses, target)).id, statusCategory: (mapped || defaultStatus(statuses, target)).category, number: n,
      key: `${target.key}-${n}`, oldKeys: [...new Set([...(x.oldKeys || []), x.key])] } };
  });
  return { patches, count: patches.length, newKey: patches[0].patch.key, unmappedStatus: patches.filter((p) => !p.mapped).length,
    cleared: { cycle: family.some((f) => all.find((i) => i.id === f.id)?.cycleId), parent: !!issue.parentId } };
}
