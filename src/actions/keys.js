/**
 * Keymap bridge (non-lazy, data only). Every issue-scope shortcut action maps to what happens:
 * `sub` opens that registry action's submenu on the focused row, `run` is executed directly (dialogs included). The menu code itself is a lazy chunk.
 */
const sub = (id) => ({ sub: id });
const run = (id) => ({ run: id });
export const KEY_ACTIONS = {
  'issue.status': sub('issue.status'), 'issue.priority': sub('issue.priority'), 'issue.assign': sub('issue.assign'), 'issue.dueDate': sub('issue.dueDate'), 'issue.labels': sub('issue.labels'),
  'issue.project': sub('issue.project'), 'issue.estimate': sub('issue.estimate'), 'issue.cycle': sub('issue.cycle'), 'issue.remind': sub('issue.remind'),
  'issue.assignMe': run('issue.assignMe'), 'issue.subscribe': run('issue.subscribe'), 'issue.favorite': run('issue.favorite'), 'issue.delete': run('issue.delete'),
  'issue.moveTeam': run('issue.moveTeam'), 'issue.setParent': run('mark.subOf'), 'issue.subscribers': run('issue.subscribers'), 'issue.createSub': run('create.sub'),
  'issue.moveUp': run('order.up'), 'issue.moveDown': run('order.down'), 'issue.moveTop': run('order.top'), 'issue.moveBottom': run('order.bottom'),
  'mark.related': run('mark.relates'), 'mark.blockedBy': run('mark.blocked_by'), 'mark.blocking': run('mark.blocks'), 'mark.duplicate': run('mark.duplicate'),
  'copy.id': run('copy.id'), 'copy.url': run('copy.url'), 'copy.title': run('copy.title'), 'copy.titleLink': run('copy.titleLink'), 'copy.markdown': run('copy.markdown'),
  'copy.everything': run('copy.everything'), 'copy.branch': run('copy.branch'),
};
export const KEY_ACTION_IDS = Object.keys(KEY_ACTIONS);
/** Shortcut actions that belong to the issue scope but are not menu actions. */
export const NON_MENU = ['issue.create', 'issue.createTemplate', 'issue.menu', 'issue.toggleDetails'];
