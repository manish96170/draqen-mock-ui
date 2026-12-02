import extra from './en.extra.js';

import support from './en.support.js';

export default {
  ...extra,
  ...support,
  'nav.inbox': 'Inbox', 'nav.drafts': 'Drafts', 'nav.my_issues': 'My {term.issue.other|lower}', 'nav.teams': '{term.team.other}', 'nav.issues': '{term.issue.other}', 'nav.cycles': '{term.cycle.other}',
  'nav.projects': '{term.project.other}', 'nav.views': 'Views', 'nav.customers': '{term.customer.other}', 'nav.dashboards': 'Dashboards', 'nav.roadmap': 'Roadmap', 'nav.initiatives': 'Initiatives', 'nav.reviews': 'Reviews',
  'nav.settings': 'Settings', 'nav.favorites': 'Favorites', 'nav.workspace': '{term.workspace.one}', 'nav.personal': 'Personal', 'nav.help': 'Help',
  'nav.my_tickets': 'My tickets', 'nav.new_ticket': 'New ticket', 'nav.kb': 'Knowledge base', 'nav.customize': 'Customise sidebar', 'nav.reset': 'Reset to default',
  'create.new_issue': 'New {term.issue.one|lower}', 'create.title.placeholder': '{term.issue.one} title', 'create.submit': 'Create {term.issue.one|lower}',
  'list.bulk.selected': '{count, plural, one {# {term.issue.one|lower} selected} other {# {term.issue.other|lower} selected}}',
  'list.empty.title': 'No {term.issue.other|lower} match', 'list.empty.desc': 'Try removing a filter or create a new {term.issue.one|lower}.',
  'list.group.none': 'No grouping', 'list.layout.list': 'List', 'list.layout.board': 'Board', 'list.display': 'Display', 'list.group_by': 'Group by', 'list.sort_by': 'Sort by',
  'issue.status': '{term.status.one}', 'issue.priority': '{term.priority.one}', 'issue.assignee': 'Assignee', 'issue.labels': '{term.label.other}', 'issue.project': '{term.project.one}',
  'issue.cycle': '{term.cycle.one}', 'issue.estimate': 'Estimate', 'issue.due': 'Due date', 'issue.activity': 'Activity', 'issue.subissues': '{term.sub_issue.other}',
  'comment.internal': 'Internal note', 'comment.external': 'Reply to customer', 'comment.submit': 'Comment', 'comment.internal.hint': 'Only staff can see internal notes.',
  'gate.title': '{term.resolution.one} required', 'gate.desc': 'This {term.issue.one|lower} cannot be completed without {term.resolution.one|lower} notes.',
  'common.cancel': 'Cancel', 'common.save': 'Save', 'common.undo': 'Undo', 'common.close': 'Close', 'common.search': 'Search…', 'common.coming': 'Coming in mock',
  'mode.fullscreen': 'Enter fullscreen', 'mode.embedded': 'Exit fullscreen', 'cmd.placeholder': 'Type a command or search… (i, p, u, t, l, f, d prefixes)',
  'cmd.empty': 'No results', 'help.title': 'Keyboard shortcuts', 'toast.updated': '{term.issue.one} updated', 'toast.created': '{term.issue.one} created',
  'toast.denied': 'You do not have permission to do that', 'toast.deleted': '{term.issue.one} deleted',
};
