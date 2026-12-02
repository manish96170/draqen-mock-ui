/** Single source for bindings (help dialog, command menu hints, provider). Mirrors docs/08-keyboard-shortcuts.md. */
const b = (keys, action, label, scope = 'global', group = 'Global', extra = {}) => ({ keys, action, label, scope, group, ...extra });

export const SHORTCUTS = [
  b('mod+k', 'cmd.open', 'Command menu', 'global', 'Global', { inEditor: true, linear: true }),
  b('c', 'issue.create', 'Create issue'),
  b('alt+c', 'issue.createTemplate', 'Create from template', 'global', 'Global', { linear: true }),
  b('/', 'search.open', 'Search workspace'),
  b('escape', 'ui.escape', 'Close / clear', 'global', 'Global', { inEditor: true }),
  b('mod+z', 'undo', 'Undo'),
  b('mod+/', 'help.open', 'Show shortcut help', 'global', 'Global', { inEditor: true }),
  b('?', 'help.open', 'Shortcut help (alias)'),
  b('g f', 'mode.toggle', 'Toggle fullscreen', 'global', 'Navigation'),
  b('g i', 'nav.inbox', 'Go to Inbox', 'global', 'Navigation'), b('g m', 'nav.my', 'Go to My issues', 'global', 'Navigation'),
  b('g t', 'nav.triage', 'Go to Triage', 'global', 'Navigation'), b('g a', 'nav.active', 'Go to Active', 'global', 'Navigation'),
  b('g b', 'nav.backlog', 'Go to Backlog', 'global', 'Navigation'), b('g c', 'nav.cycles', 'Go to Cycles', 'global', 'Navigation'),
  b('g p', 'nav.projects', 'Go to Projects', 'global', 'Navigation'), b('g v', 'nav.views', 'Go to Views', 'global', 'Navigation'),
  b('g d', 'nav.dashboards', 'Go to Dashboards', 'global', 'Navigation'), b('g r', 'nav.roadmap', 'Go to Roadmap', 'global', 'Navigation'), b('g shift+r', 'nav.reviews', 'Go to Reviews', 'global', 'Navigation'),
  b('o r', 'review.open', 'Open a review by number, title or repo', 'global', 'Navigation'), b('shift+o', 'review.openProvider', 'Open in provider (MR / PR)', 'reviews', 'Code review'),
  b('g shift+d', 'nav.drafts', 'Go to Drafts', 'global', 'Navigation'), b('g shift+h', 'nav.reminders', 'Go to Reminders (Inbox)', 'global', 'Navigation'),
  b('g u', 'nav.customers', 'Go to Customers', 'global', 'Navigation'), b('g k', 'nav.kb', 'Go to Knowledge base', 'global', 'Navigation'),
  b('g q', 'nav.queue', 'Go to Support queue', 'global', 'Navigation'), b('g e', 'nav.docs', 'Go to Docs', 'global', 'Navigation'),
  b('g shift+p', 'nav.plan', 'Go to Usage & limits', 'global', 'Navigation'), b('g shift+b', 'nav.billing', 'Go to Billing', 'global', 'Navigation'),
  b('g shift+i', 'nav.instance', 'Go to Instance console', 'global', 'Navigation'),
  b('g s', 'nav.settings', 'Go to Settings', 'global', 'Navigation'), b('o w', 'workspace.switch', 'Switch workspace', 'global', 'Navigation'),
  b('j', 'list.next', 'Next item', 'list', 'List'), b('k', 'list.prev', 'Previous item', 'list', 'List'), b('enter', 'list.open', 'Open in peek', 'list', 'List'), b('mod+shift+enter', 'list.openFull', 'Open full page', 'list', 'List'), b('shift+i', 'list.insights', 'Toggle insights panel', 'list', 'List'),
  b('shift+f10', 'issue.menu', 'Open issue menu', 'issue', 'Issue', { linear: true }), b('contextmenu', 'issue.menu', 'Open issue menu (menu key)', 'issue', 'Issue'),
  b('x', 'list.select', 'Select item', 'list', 'List'), b('mod+a', 'list.selectAll', 'Select all', 'list', 'List'), b('space', 'list.peek', 'Quick look', 'list', 'List'),
  b('mod+b', 'list.toggleLayout', 'Toggle list / board', 'list', 'List', { linear: true }), b('f', 'list.filter', 'Filter menu', 'list', 'List'), b('shift+v', 'list.display', 'Display options', 'list', 'List'),
  b('s', 'issue.status', 'Set status', 'issue', 'Issue'), b('a', 'issue.assign', 'Assign', 'issue', 'Issue'), b('i', 'issue.assignMe', 'Assign to me', 'issue', 'Issue'),
  b('p', 'issue.priority', 'Set priority', 'issue', 'Issue'), b('l', 'issue.labels', 'Set labels', 'issue', 'Issue'), b('mod+backspace', 'issue.delete', 'Delete issue', 'issue', 'Issue'), b('mod+delete', 'issue.delete', 'Delete issue (Windows and Linux)', 'issue', 'Issue'),
  ...[['shift+d', 'issue.dueDate', 'Set due date'], ['shift+p', 'issue.project', 'Add to project'], ['shift+e', 'issue.estimate', 'Set estimate'], ['shift+c', 'issue.cycle', 'Move to cycle'],
    ['shift+s', 'issue.subscribe', 'Subscribe / unsubscribe'], ['shift+w', 'issue.subscribers', 'Manage subscribers'], ['shift+h', 'issue.remind', 'Remind me'], ['shift+f', 'issue.favorite', 'Favorite / remove favorite'],
    ['shift+m', 'issue.moveTeam', 'Move to team'], ['shift+u', 'issue.setParent', 'Set parent (sub-issue of)'], ['shift+o', 'issue.createSub', 'Create sub-issue'],
    ['alt+arrowup', 'issue.moveUp', 'Move up'], ['alt+arrowdown', 'issue.moveDown', 'Move down'], ['alt+shift+arrowup', 'issue.moveTop', 'Move to top'], ['alt+shift+arrowdown', 'issue.moveBottom', 'Move to bottom'],
  ].map(([k, a, l]) => b(k, a, l, 'issue', 'Issue')),
  ...[['r', 'mark.related', 'Mark as related to'], ['b', 'mark.blockedBy', 'Mark as blocked by'], ['x', 'mark.blocking', 'Mark as blocking'], ['m', 'mark.duplicate', 'Mark as duplicate of']].map(([k, a, l]) => b(`m ${k}`, a, l, 'issue', 'Issue')),
  ...[['i', 'copy.id', 'Copy ID'], ['u', 'copy.url', 'Copy URL'], ['t', 'copy.title', 'Copy title'], ['l', 'copy.titleLink', 'Copy title as link'], ['m', 'copy.markdown', 'Copy issue as Markdown'], ['e', 'copy.everything', 'Copy everything as Markdown'], ['b', 'copy.branch', 'Copy git branch name']].map(([k, a, l]) => b(`y ${k}`, a, l, 'issue', 'Issue')),
  b('mod+shift+.', 'copy.branch', 'Copy git branch name (Linear key)', 'issue', 'Issue', { linear: true }),
  b('mod+i', 'issue.toggleDetails', 'Toggle details sidebar', 'issue', 'Issue', { linear: true }), b('mod+enter', 'composer.submit', 'Submit comment', 'issue', 'Issue', { inEditor: true }),
  b('i', 'queue.claim', 'Claim ticket (assign to me)', 'queue', 'Support queue'), b('n', 'queue.claimNext', 'Claim next ticket', 'queue', 'Support queue'),
  b('j', 'diff.nextFile', 'Next file', 'review-diff', 'Code review'), b('k', 'diff.prevFile', 'Previous file', 'review-diff', 'Code review'), b('mod+b', 'diff.toggleSplit', 'Toggle split / unified diff', 'review-diff', 'Code review', { linear: true }),
  b('v', 'diff.markViewed', 'Mark file reviewed', 'review-diff', 'Code review'),
  b('mod+shift+space', 'composer.chord', 'Composer actions (leader chord)', 'composer', 'Support composer', { inEditor: true, opens: true }),
  ...[['i', 'composer.toggleInternal', 'Toggle internal / external'], ['t', 'composer.translate', 'Translate preview'], ['r', 'composer.canned', 'Canned responses'], ['m', 'composer.macros', 'Macros'],
    ['a', 'composer.attach', 'Attach file'], ['s', 'composer.sendStatus', 'Send and set status']].map(([k, a, l]) => b(`mod+shift+space ${k}`, a, l, 'composer', 'Support composer', { inEditor: true, leader: true })),
  b('mod+shift+enter', 'composer.sendResolve', 'Send and resolve', 'composer', 'Support composer', { inEditor: true }),
  b('t', 'rule.test', 'Open test run panel', 'rule-editor', 'Rule editor'), b('mod+shift+enter', 'rule.publish', 'Publish rule', 'rule-editor', 'Rule editor', { inEditor: true }),
  b('mod+s', 'rule.save', 'Save draft', 'rule-editor', 'Rule editor', { inEditor: true }),
];
/** Keys that a browser or OS reserves (see docs/08 "Browser conflicts"). A binding on one of these must be a Linear-shipped one (`linear: true`) with a command-menu entry and a visible button. Claims from memory, partly unverified. */
export const RESERVED = [
  ['mod+shift+n', 'Chrome/Edge/Firefox/Safari private window'], ['mod+shift+t', 'all browsers: reopen closed tab'], ['mod+shift+i', 'DevTools (Chrome/Edge/Firefox)'],
  ['mod+shift+p', 'Firefox private window'], ['mod+shift+o', 'Chrome/Firefox bookmark manager'], ['mod+shift+m', 'Chrome profiles, Firefox responsive mode'], ['mod+shift+a', 'Chrome tab search, Firefox add-ons'],
  ['mod+shift+s', 'Edge web capture, Firefox screenshot'], ['mod+shift+f', 'Chrome macOS toolbar in fullscreen'], ['mod+shift+v', 'paste as plain text'], ['mod+shift+l', 'Safari sidebar'],
  ['mod+alt+t', 'Linux terminal'], ['mod+alt+h', 'macOS hide others'], ['mod+alt+j', 'Chrome console macOS, Linux desktop'], ['mod+alt+k', 'Firefox console macOS'], ['mod+alt+v', 'Linux desktop'],
  ['mod+alt+r', 'Linux desktop'], ['mod+alt+p', 'Linux desktop'], ['mod+alt+f', 'Linux desktop'], ['mod+alt+m', 'macOS minimize all'], ['mod+alt+enter', 'desktop shortcuts'], ['mod+.', 'Safari stop'],
  ['alt+left', 'browser back'], ['alt+right', 'browser forward'], ['alt+n', 'Alt mnemonics / dead key'], ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`alt+${n}`, 'Linux tab switching']),
  ['alt+f', 'browser menu'], ['mod+j', 'downloads'], ['mod+f', 'find in page'], ['mod+k', 'omnibox search (Chrome/Firefox)'], ['mod+b', 'Firefox bookmarks sidebar'], ['mod+i', 'Firefox page info'], ['alt+c', 'menu mnemonics'],
].map(([keys, by]) => ({ keys, by }));
export const reservedBy = (keys) => RESERVED.find((x) => x.keys === keys)?.by;
export const GROUPS = ['Global', 'Navigation', 'List', 'Issue', 'Support queue', 'Support composer', 'Rule editor', 'Code review'];
/** Personal overrides (action -> keys) and the accessibility switch for single-key shortcuts; set from preferences. */
export const binding = { overrides: {}, singleKeys: true };
const FIRST = new Map();
SHORTCUTS.forEach((s) => !FIRST.has(s.action) && FIRST.set(s.action, s));
/** Effective keys of a binding (null when disabled by "disable single-key shortcuts"). */
export const keysOf = (s) => {
  const k = (FIRST.get(s.action) === s && binding.overrides[s.action]) || s.keys;
  return !binding.singleKeys && isSingleKey(k) ? null : k;
};
/** A single-key shortcut or chord: every step is a bare key or Shift plus a bare key (modifier combos, F-keys, Enter, Space, Esc stay on). */
export const isSingleKey = (k) => k.split(' ').every((c) => /^(shift\+)?[a-z0-9.?\/]$/.test(c));
export const isChordPrefix = (k) => SHORTCUTS.some((s) => !s.leader && keysOf(s)?.startsWith(`${k} `));
