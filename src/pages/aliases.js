/**
 * Inventory pages that have no page of their own yet but are covered by a built page: the route redirects there
 * instead of showing a stub. Remove an entry when `src/pages/<id>/page.jsx` is created.
 */
export const ALIASES = {
  reports: '/dashboards',
  'admin-workspace': '/admin/general',
  'admin-terminology': '/admin/general',
  'admin-regional': '/admin/general',
  'admin-team': '/admin/teams?team=:team',
  settings: '/preferences',
  'admin-statuses': '/admin/workflows?tab=statuses',
  'admin-glossary': '/admin/translation',
  'admin-calendars': '/admin/sla?tab=calendars',
  'admin-escalations': '/admin/sla?tab=pause',
  'plan-usage': '/admin/workspace/plan',
  billing: '/admin/billing',
};
