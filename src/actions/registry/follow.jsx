import { hintFor } from '../hints.js';
import { editable, nextCycle, common } from '../ctx.js';
import { remindPresets, parseRemind, parseIsoDate } from '../dateparse.js';
import { dateSpec } from './pickers.jsx';
import { RELATION_LABEL } from '../relations.js';
import { TEMPLATES } from '../../shell/create/config.js';

const ROW = ['row', 'board', 'peek', 'detail', 'command'];
const ROWB = [...ROW, 'bulk'];
const viewer = (c) => c.persona.kind === 'staff' && c.can('issue.view');
const isFav = (c, i) => c.personal.favorites.some((f) => f.type === 'issue' && f.targetId === i.id);

/** Group D and E (spec 3.17 to 3.20). */
export const FOLLOW_ACTIONS = [
  { id: 'issue.favorite', label: 'Favorite', icon: 'star', cmd: 'Favorite', group: 'D', surfaces: ROWB, bulk: 'each', can: viewer,
    item: (c, h) => { const on = c.issues.every((i) => isFav(c, i)); return { id: 'issue.favorite', label: on ? 'Remove from favorites' : 'Favorite', icon: 'star', shortcut: hintFor('issue.favorite'), announce: on ? 'Removed from favorites' : 'Added to favorites', onSelect: () => h.run('issue.favorite') }; } },
  { id: 'issue.subscribe', label: 'Subscribe', icon: 'bell', cmd: 'Subscribe', group: 'D', surfaces: ROWB, bulk: 'each', can: viewer,
    item: (c, h) => { const on = c.issues.every((i) => c.personal.subscriptions[i.id]); return { id: 'issue.subscribe', label: on ? 'Unsubscribe' : 'Subscribe', icon: 'bell', shortcut: hintFor('issue.subscribe'), announce: on ? 'Unsubscribed' : 'Subscribed', onSelect: () => h.run('issue.subscribe') }; } },
  { id: 'issue.remind', label: 'Remind me', icon: 'clock', cmd: 'Remind me...', group: 'D', surfaces: ROWB, bulk: 'each', can: viewer,
    item: (c, h) => {
      const { now, locale, weekStart } = c.opts;
      const cur = common(c.issues, (i) => c.personal.reminders[i.id]?.at);
      const any = c.issues.some((i) => c.personal.reminders[i.id]);
      const nc = nextCycle(c);
      const set = (at, label, hint) => ({ id: `r-${at}`, label, hint, announce: 'Reminder set', onSelect: () => h.remind(at) });
      return { id: 'issue.remind', label: 'Remind me', icon: 'clock', shortcut: hintFor('issue.remind'), sub: { placeholder: 'Remind me...', hint: 'Try: 4 pm, 2 days, in 5 weeks', filter: 'always', items: (q) => {
        if (q.trim()) { const p = parseRemind(q, { now, locale, weekStart }); return p ? [set(p.at, p.label)] : []; }
        return [...(cur ? [{ heading: `Reminder set for ${new Date(cur).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}` }] : []), ...(any ? [{ id: 'remove', label: 'Remove reminder', announce: 'Reminder removed', onSelect: () => h.remind(null) }] : []),
          ...remindPresets(now, { weekStart, nextCycleStart: nc ? parseIsoDate(nc.startsAt) : null }).map((p) => set(p.at, p.label, p.hint)), { id: 'custom', label: 'Custom...', onSelect: () => h.dialog('remind') }];
      } } };
    } },
  { id: 'issue.archive', label: 'Archive', icon: 'folder', cmd: 'Archive', group: 'E', surfaces: ROWB, bulk: 'each', can: (c) => editable(c),
    item: (c, h) => ({ id: 'issue.archive', label: 'Archive', icon: 'folder', announce: 'Archived', onSelect: () => h.run('issue.archive') }) },
  { id: 'issue.delete', label: 'Delete', icon: 'trash', cmd: 'Delete', group: 'E', surfaces: ROWB, bulk: 'each', can: (c) => c.persona.kind === 'staff' && c.can('issue.delete'),
    item: (c, h) => ({ id: 'issue.delete', label: 'Delete', icon: 'trash', danger: true, shortcut: hintFor('issue.delete'), onSelect: () => h.run('issue.delete') }) },
];

/** Items of the detail page only (spec section 3, after group E). Each is omitted when its feature is off. */
export const PAGE_ACTIONS = [
  { id: 'issue.addLink', label: 'Add link...', icon: 'link', cmd: 'Add link...', group: 'P', surfaces: ['detail', 'command'], bulk: 'none', can: (c) => !!c.one && editable(c),
    item: (c, h) => ({ id: 'issue.addLink', label: 'Add link...', icon: 'link', onSelect: () => h.dialog('link') }) },
  { id: 'issue.addCustomerRequest', label: 'Add customer request...', icon: 'building', cmd: 'Add customer request...', group: 'P', surfaces: ['detail', 'command'], bulk: 'none', can: (c) => !!c.one && editable(c) && c.entitled('customers') && c.can('customers.view'),
    item: (c, h) => ({ id: 'issue.addCustomerRequest', label: 'Add customer request...', icon: 'building', onSelect: () => h.dialog('pickCustomer') }) },
  { id: 'issue.applyTemplate', label: 'Apply template', icon: 'sparkle', cmd: 'Apply template...', group: 'P', surfaces: ['detail', 'command'], bulk: 'none', can: (c) => !!c.one && editable(c),
    item: (c, h) => ({ id: 'issue.applyTemplate', label: 'Apply template', icon: 'sparkle', sub: { placeholder: 'Apply template...', items: TEMPLATES.map((t) => ({ id: t.id, label: t.name, announce: `Template ${t.name} applied`, onSelect: () => h.set({ typeId: t.typeId, description: t.description, priority: t.priority || 0 }) })) } }) },
  { id: 'issue.removeRelation', label: 'Remove', icon: 'x', cmd: 'Remove relation...', group: 'P', surfaces: ['detail'], bulk: 'none', can: (c) => !!c.one && editable(c) && (c.one.relations || []).length > 0,
    item: (c, h) => ({ id: 'issue.removeRelation', label: 'Remove', icon: 'x', sub: { placeholder: 'Remove relation...', items: c.one.relations.map((r) => {
      const o = c.data.issues.find((i) => i.id === r.id);
      return { id: `rm-${r.id}`, label: `${RELATION_LABEL[r.type]} ${o?.key || r.id}`, announce: 'Relation removed', onSelect: () => h.removeRelation(r.id) };
    }) } }) },
  { id: 'issue.rename', label: 'Rename...', icon: 'italic', cmd: 'Rename...', group: 'P', surfaces: ['detail', 'peek'], bulk: 'none', can: (c) => !!c.one && editable(c),
    item: (c, h) => ({ id: 'issue.rename', label: 'Rename...', icon: 'italic', shortcut: hintFor('issue.rename'), onSelect: () => h.run('issue.rename') }) },
];

/** More properties (spec 4.13): fields that are not top-level items. Omitted when it would be empty. */
export const MORE_ACTION = {
  id: 'issue.moreProps', label: 'More properties', icon: 'more', cmd: 'More properties...', group: 'A', surfaces: ROW, bulk: 'same', can: (c) => editable(c) && rows(c).length > 0,
  item: (c, h) => ({ id: 'issue.moreProps', label: 'More properties', icon: 'more', sub: { placeholder: 'More properties...', items: rows(c, h) } }),
};
function rows(c, h) {
  const none = h || { dialog() {}, set() {} };
  const types = c.team ? c.data.types.filter((t) => t.workflowId === c.team.workflowId) : [];
  const cur = common(c.issues, (i) => i.typeId);
  return [
    ...(!c.bulk && c.can('issue.create') && c.data.teams.length > 1 && c.persona.teamCount > 1 ? [{ id: 'mp-team', label: 'Team', icon: 'users', shortcut: hintFor('issue.moveTeam'), onSelect: () => none.dialog('moveTeam') }] : []),
    ...(!c.bulk ? [{ id: 'mp-parent', label: 'Parent issue', icon: 'link', shortcut: hintFor('issue.setParent'), onSelect: () => none.dialog('pickIssue', { kind: 'subOf' }) }] : []),
    { id: 'mp-start', label: 'Start date', icon: 'calendar', sub: dateSpec(c, none, 'startDate') },
    ...(types.length > 1 ? [{ id: 'mp-type', label: 'Issue type', icon: 'tag', sub: { placeholder: 'Issue type...', items: types.map((t) => ({ id: t.id, label: t.name, checked: cur === t.id, announce: `Type set to ${t.name}`, onSelect: () => none.set({ typeId: t.id }) })) } }] : []),
    ...(!c.bulk && c.entitled('customers') && c.can('customers.view') ? [{ id: 'mp-customer', label: 'Customer', icon: 'building', onSelect: () => none.dialog('pickCustomer') }] : []),
    ...(!c.bulk ? [{ id: 'mp-link', label: 'Add link...', icon: 'link', onSelect: () => none.dialog('link') }] : []),
  ];
}
