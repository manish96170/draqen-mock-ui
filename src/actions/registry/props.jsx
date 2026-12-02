import { hintFor } from '../hints.js';
import { editable, statusesOf, common } from '../ctx.js';
import { configOf } from '../teamConfig.js';
import { statusSpec, prioritySpec, assigneeSpec, dateSpec, labelsSpec, projectSpec, estimateSpec, cycleSpec } from './pickers.jsx';

const PAGE = ['row', 'board', 'peek', 'command', 'bulk'];
const ALL = ['row', 'board', 'peek', 'detail', 'command', 'bulk'];
const mk = (id, label, icon, cmd, surfaces, spec, can, extra = {}) => ({
  id, label, icon, cmd, group: 'A', surfaces, can, bulk: 'same',
  item: (c, h) => ({ id, label, icon, shortcut: hintFor(id), sub: spec(c, h) }), ...extra,
});
const needsTeam = (c) => editable(c) && !!c.team;

/** Group A (spec 3.1 to 3.9). Detail page omits the property pickers (they are the sidebar) but their keys and command entries still work. */
export const PROPERTY_ACTIONS = [
  mk('issue.status', 'Status', 'dot', 'Change status...', PAGE, statusSpec, (c) => needsTeam(c) && statusesOf(c).length > 0),
  mk('issue.priority', 'Priority', 'bolt', 'Change priority to...', PAGE, prioritySpec, editable),
  mk('issue.assign', 'Assignee', 'user', 'Assign to...', PAGE, assigneeSpec, editable),
  { id: 'issue.assignMe', label: 'Assign to me', icon: 'user', cmd: 'Assign to me', group: 'A', surfaces: ['command', 'bulk'], bulk: 'same', can: editable,
    item: (c, h) => ({ id: 'issue.assignMe', label: 'Assign to me', icon: 'user', shortcut: hintFor('issue.assignMe'), announce: 'Assigned to you', onSelect: () => h.set({ assigneeId: c.persona.memberId }) }) },
  mk('issue.dueDate', 'Due date', 'calendar', 'Set due date...', ALL, (c, h) => dateSpec(c, h, 'dueDate'), editable),
  mk('issue.labels', 'Labels', 'tag', 'Change or add labels...', PAGE, labelsSpec, editable, { bulk: 'tri' }),
  mk('issue.project', 'Project', 'folder', 'Add to project...', PAGE, projectSpec, (c) => editable(c) && (c.data.projects.some((p) => c.teamIds.every((t) => (p.teamIds || []).includes(t))) || common(c.issues, (i) => i.projectId) != null)),
  mk('issue.estimate', 'Estimate', 'chart', 'Set estimate...', PAGE, estimateSpec, (c) => needsTeam(c) && configOf(c.team).scale !== 'none'),
  mk('issue.cycle', 'Cycle', 'cycle', 'Move to cycle...', PAGE, cycleSpec, (c) => needsTeam(c) && c.entitled('cycles') && configOf(c.team).cycles),
];
export const PROPERTY_ROWS = new Set(['issue.status', 'issue.priority', 'issue.assign', 'issue.labels', 'issue.project', 'issue.cycle', 'issue.estimate']);
