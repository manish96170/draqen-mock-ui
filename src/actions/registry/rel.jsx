import { hintFor } from '../hints.js';
import { editable } from '../ctx.js';
import { isEpic, depthOf, byIdMap } from '../../store/hierarchy.js';
import { convertRows } from '../issueOps.js';
import { RELATION_LABEL } from '../relations.js';

const ROW = ['row', 'board', 'peek', 'detail', 'command'];
const single = (c) => !!c.one && c.persona.kind === 'staff';
const open = (c) => single(c) && !c.one.archivedAt;

/** Group B: relations (spec 3.10, 3.11). */
export const RELATION_ACTIONS = [
  { id: 'issue.createRelated', label: 'Create related', icon: 'plus', cmd: 'Create related issue...', group: 'B', surfaces: ROW, bulk: 'none', flat: true,
    can: (c) => open(c) && c.can('issue.create'),
    item: (c, h) => {
      const byId = byIdMap(c.data.issues);
      const deep = depthOf(c.one, byId) + 1 > c.opts.maxDepth;
      const r = (kind, label, key) => ({ id: `rel-${kind}`, label, shortcut: key, onSelect: () => h.createRelated(kind) });
      return { id: 'issue.createRelated', label: 'Create related', icon: 'plus', sub: { placeholder: 'Create related...', items: [
        r('issue', 'Issue...'), ...(deep ? [] : [r('sub', 'Sub-issue...', hintFor('issue.createSub'))]), ...(isEpic(c.one) ? [] : [r('parent', 'Parent issue...')]), r('blocked', 'Blocked issue...'), r('blocking', 'Blocking issue...')] } };
    } },
  { id: 'issue.markAs', label: 'Mark as', icon: 'link', cmd: 'Mark as...', group: 'B', surfaces: [...ROW, 'bulk'], bulk: 'same', flat: true,
    can: (c) => c.persona.kind === 'staff' && editable(c),
    item: (c, h) => {
      const r = (kind, label, id) => ({ id: `mark-${kind}`, label, shortcut: id ? hintFor(id) : undefined, onSelect: () => h.dialog('pickIssue', { kind }) });
      return { id: 'issue.markAs', label: 'Mark as', icon: 'link', sub: { placeholder: 'Mark as...', items: [
        ...(c.bulk ? [] : [r('parentOf', 'Parent of...')]), r('subOf', 'Sub-issue of...', 'issue.setParent'), r('relates', 'Related to...', 'mark.related'), r('blocked_by', 'Blocked by...', 'mark.blockedBy'), r('blocks', 'Blocking...', 'mark.blocking'),
        ...(c.bulk || c.opts.duplicateOff ? [] : [r('duplicate', 'Duplicate of...', 'mark.duplicate')])] } };
    } },
];
export { RELATION_LABEL };

const COPY = [['copy.id', 'Copy ID', 'Copy issue IDs'], ['copy.url', 'Copy URL', 'Copy issue URLs'], ['copy.title', 'Copy title', 'Copy titles'], ['copy.titleLink', 'Copy title as link'],
  ['copy.markdown', 'Copy issue as Markdown'], ['copy.everything', 'Copy everything as Markdown'], ['copy.branch', 'Copy git branch name']];
/** Group C (spec 3.12 to 3.16). */
export const LINK_ACTIONS = [
  { id: 'issue.copy', label: 'Copy', icon: 'link', cmd: 'Copy...', group: 'C', surfaces: [...ROW, 'bulk'], bulk: 'same', flat: true, can: (c) => c.persona.kind === 'staff' || c.can('issue.view'),
    item: (c, h) => ({ id: 'issue.copy', label: 'Copy', icon: 'link', sub: { placeholder: 'Copy...', filter: false, items: COPY.filter(([id]) => !c.bulk || ['copy.id', 'copy.url', 'copy.title'].includes(id))
      .map(([id, label, many]) => ({ id, label: c.bulk && many ? many : label, shortcut: hintFor(id), announce: 'Copied', onSelect: () => h.run(id) })) } }) },
  { id: 'issue.convert', label: 'Convert to', icon: 'sort', cmd: 'Convert to...', group: 'C', surfaces: ROW, bulk: 'none', flat: true, can: (c) => open(c) && editable(c) && convertRows(c.one, { epicType: epicOn(c), maxDepth: c.opts.maxDepth }).length > 0,
    item: (c, h) => ({ id: 'issue.convert', label: 'Convert to', icon: 'sort', sub: { placeholder: 'Convert to...', filter: false, items: convertRows(c.one, { epicType: epicOn(c) }).map((r) => ({ id: `conv-${r.id}`, label: r.label, onSelect: () => h.convert(r.id) })) } }) },
  { id: 'issue.clone', label: 'Make a copy...', icon: 'copy', cmd: 'Make a copy...', group: 'C', surfaces: ROW, bulk: 'none', can: (c) => open(c) && c.can('issue.create'),
    item: (c, h) => ({ id: 'issue.clone', label: 'Make a copy...', icon: 'paperclip', onSelect: () => h.dialog('clone') }) },
  { id: 'issue.move', label: 'Move', icon: 'drag', cmd: 'Move...', group: 'C', surfaces: ROW, bulk: 'none', flat: true, can: (c) => open(c) && editable(c) && (c.opts.manualSort || teamsOpen(c)),
    item: (c, h) => {
      const { first, last } = c.opts.pos;
      const m = (dir, label, k) => ({ id: `move-${dir}`, label, shortcut: hintFor(k), onSelect: () => h.order(dir) });
      const order = c.opts.manualSort ? [...(first ? [] : [m('top', 'Move to top', 'issue.moveTop'), m('up', 'Move up', 'issue.moveUp')]), ...(last ? [] : [m('down', 'Move down', 'issue.moveDown'), m('bottom', 'Move to bottom', 'issue.moveBottom')])] : [];
      return { id: 'issue.move', label: 'Move', icon: 'drag', sub: { placeholder: 'Move...', filter: false, items: [...order, ...(order.length && teamsOpen(c) ? [{ separator: true }] : []),
        ...(teamsOpen(c) ? [{ id: 'move-team', label: 'To team...', shortcut: hintFor('issue.moveTeam'), onSelect: () => h.dialog('moveTeam') }] : [])] } };
    } },
  { id: 'issue.moveTeam', label: 'Move to team...', icon: 'users', cmd: 'Move to a different team...', group: 'C', surfaces: ['bulk', 'command'], bulk: 'same', can: (c) => editable(c) && teamsOpen(c),
    item: (c, h) => ({ id: 'issue.moveTeam', label: 'Move to a different team...', icon: 'users', shortcut: hintFor('issue.moveTeam'), onSelect: () => h.dialog('moveTeam') }) },
  { id: 'issue.openIn', label: 'Open in', icon: 'expand', cmd: 'Open in...', group: 'C', surfaces: ROW, bulk: 'none', flat: true, can: (c) => !!c.one && c.persona.kind === 'staff',
    item: (c, h) => {
      const r = (id, label, fn, shortcut) => ({ id, label, shortcut, onSelect: fn });
      return { id: 'issue.openIn', label: 'Open in', icon: 'expand', sub: { placeholder: 'Open in...', filter: false, items: [r('open-tab', 'New tab', () => h.run('open.tab')),
        ...(c.surface === 'peek' ? [] : [r('open-peek', 'Peek', () => h.run('open.peek'))]), ...(c.surface === 'detail' ? [] : [r('open-full', 'Full page', () => h.run('open.full'), hintFor('list.openFull'))]),
        ...(c.opts.desktopLinkTemplate ? [r('open-desktop', 'Desktop app', () => h.run('open.desktop'))] : []), ...(c.opts.prUrl ? [r('open-pr', 'Pull request', () => h.run('open.pr'))] : [])] } };
    } },
];
function epicOn(c) { const t = c.team; return !!t && (c.opts.epicTeams || []).includes(t.key); }
function teamsOpen(c) { return c.can('issue.create') && c.data.teams.length > 1 && !!c.persona.teamCount && c.persona.teamCount > 1; }
