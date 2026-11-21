const L = (id, field, value, op = 'in') => ({ id, field, op, value });
const at = (d) => `2026-11-${String(d).padStart(2, '0')}T09:00:00.000Z`;
const DISPLAY = { layout: 'list', groupBy: 'status', subGroupBy: 'none', sort: 'updatedAt', density: 'compact', showSub: true, columns: ['key', 'title', 'status', 'assignee'] };

const view = (id, name, scope, extra) => ({
  id, name, entity: 'issues', scope, ownerId: 'm-1', favorite: false, subscribed: false, pinned: 'none', filter: [], display: DISPLAY, grants: [], link: null, query: '',
  versions: [{ id: `${id}-v1`, n: 1, by: 'Ada Lovelace', at: at(3), summary: 'Created', snapshot: null }], ...extra,
});

export const VIEWS = [
  view('v-my-bugs', 'My open bugs', 'personal', { favorite: true, ownerId: 'm-1', filter: [L('f1', 'type', ['ty-bug']), L('f2', 'statusCategory', ['completed', 'canceled'], 'nin')], pinned: 'sidebar' }),
  view('v-urgent', 'Urgent and high', 'team', { teamId: 't-eng', favorite: true, filter: [L('f3', 'priority', ['1', '2'])], display: { ...DISPLAY, layout: 'board' },
    grants: [{ id: 'team-t-eng', type: 'team', targetId: 't-eng', label: 'Engineering', right: 'edit' }], subscribed: true }),
  view('v-unassigned', 'Unassigned backlog', 'team', { teamId: 't-eng', filter: [L('f4', 'assignee', [''], 'in')], grants: [{ id: 'team-t-eng', type: 'team', targetId: 't-eng', label: 'Engineering', right: 'view' }] }),
  view('v-support', 'Support escalations', 'team', { teamId: 't-sup', filter: [L('f5', 'team', ['t-sup']), L('f6', 'priority', ['1'])], display: { ...DISPLAY, layout: 'table' } }),
  view('v-all-open', 'All open work', 'workspace', { favorite: false, filter: [L('f7', 'statusCategory', ['completed', 'canceled'], 'nin')], grants: [{ id: 'workspace-all', type: 'workspace', targetId: 'all', label: 'Everyone', right: 'view' }], display: { ...DISPLAY, groupBy: 'team' } }),
  view('v-ops', 'Ops incidents', 'workspace', { ownerId: 'm-3', filter: [L('f8', 'type', ['ty-incident'])], grants: [{ id: 'role-r1', type: 'role', targetId: 'Developer', label: 'Developer', right: 'view' }], subscribed: true }),
  view('v-dsn', 'Design review queue', 'personal', { ownerId: 'm-10', filter: [L('f9', 'team', ['t-dsn'])] }),
];
VIEWS[1].versions.unshift({ id: 'v-urgent-v2', n: 2, by: 'Grace Hopper', at: at(10), summary: 'Changed filter: added priority', snapshot: { filter: [L('f3', 'priority', ['1'])] } });

const w = (id, type, title, x, y, ww, h, config = {}) => ({ id, type, title, x, y, w: ww, h, config });
const cfg = (o) => ({ groupBy: 'status', metric: 'count', dateRange: '30d', compare: 'none', chart: 'bar', filter: [], ...o });

export const WIDGET_TYPES = ['kpi', 'distribution', 'trend', 'burndown', 'flow', 'sla', 'filter_list', 'customer', 'time'];
export const WIDGET_META = {
  kpi: { label: 'KPI tile', feature: null, w: 3, h: 2 }, distribution: { label: 'Distribution', feature: null, w: 4, h: 3 }, trend: { label: 'Trend', feature: null, w: 6, h: 3 },
  burndown: { label: 'Burndown / velocity', feature: 'cycles', w: 6, h: 3 }, flow: { label: 'Flow metrics', feature: 'cycles', w: 6, h: 3 },
  sla: { label: 'SLA', feature: 'sla', w: 4, h: 3 }, filter_list: { label: 'Filter list', feature: null, w: 6, h: 3 },
  customer: { label: 'Customer', feature: 'customers', w: 4, h: 3 }, time: { label: 'Time', feature: null, w: 4, h: 3 },
};

export const DASHBOARDS = [
  { id: 'd-team-health', name: 'Team health', builtIn: true, role: 'developer', favorite: true, home: true, grants: [], link: null, globalFilters: [], widgets: [
    w('a1', 'kpi', 'Open work', 0, 0, 3, 2, cfg({ chart: 'kpi', compare: 'prev' })), w('a2', 'kpi', 'Urgent open', 3, 0, 3, 2, cfg({ chart: 'kpi', filter: [L('p', 'priority', ['1'])] })),
    w('a3', 'distribution', 'Open by status', 6, 0, 6, 3, cfg({ chart: 'donut' })), w('a4', 'trend', 'Created per week', 0, 2, 6, 3, cfg({ chart: 'area', groupBy: 'week' })),
    w('a5', 'filter_list', 'Oldest urgent', 6, 3, 6, 3, cfg({ filter: [L('p', 'priority', ['1'])] })) ] },
  { id: 'd-cycle', name: 'Cycle', builtIn: true, role: 'product', favorite: false, home: false, grants: [], link: null, globalFilters: [], widgets: [
    w('b1', 'burndown', 'Burndown', 0, 0, 6, 3, cfg({ chart: 'line' })), w('b2', 'flow', 'Flow metrics', 6, 0, 6, 3, cfg({ chart: 'bar' })), w('b3', 'distribution', 'By assignee', 0, 3, 6, 3, cfg({ groupBy: 'assignee' })) ] },
  { id: 'd-sla', name: 'SLA', builtIn: true, role: 'support_lead', favorite: false, home: false, grants: [], link: null, globalFilters: [], widgets: [
    w('c1', 'sla', 'SLA at risk', 0, 0, 6, 3, cfg({ groupBy: 'priority' })), w('c2', 'kpi', 'Breached', 6, 0, 3, 2, cfg({ chart: 'kpi' })) ] },
  { id: 'd-support', name: 'Support', builtIn: true, role: 'support_lead', favorite: false, home: false, grants: [], link: null, globalFilters: [], widgets: [
    w('d1', 'customer', 'Tickets by customer', 0, 0, 6, 3, cfg({ groupBy: 'customer' })), w('d2', 'trend', 'Tickets per week', 6, 0, 6, 3, cfg({ chart: 'line', groupBy: 'week' })) ] },
  { id: 'd-customer', name: 'Customer', builtIn: true, role: 'product', favorite: false, home: false, grants: [], link: null, globalFilters: [], widgets: [
    w('e1', 'customer', 'Open by customer', 0, 0, 12, 3, cfg({ groupBy: 'customer', chart: 'bar' })) ] },
  { id: 'd-time', name: 'Time', builtIn: true, role: 'ops', favorite: false, home: false, grants: [], link: null, globalFilters: [], widgets: [
    w('f1', 'time', 'Logged hours', 0, 0, 6, 3, cfg({ chart: 'bar', groupBy: 'assignee' })), w('f2', 'time', 'Hours per week', 6, 0, 6, 3, cfg({ chart: 'line', groupBy: 'week' })) ] },
  { id: 'd-mine', name: 'Platform weekly review', builtIn: false, role: null, favorite: true, home: false, ownerId: 'm-1', grants: [{ id: 'team-t-eng', type: 'team', targetId: 't-eng', label: 'Engineering', right: 'view' }], link: null, globalFilters: [], widgets: [
    w('g1', 'distribution', 'By priority', 0, 0, 6, 3, cfg({ groupBy: 'priority', chart: 'bar' })), w('g2', 'kpi', 'Unassigned', 6, 0, 3, 2, cfg({ chart: 'kpi', filter: [L('p', 'assignee', [''])] })) ] },
];
export const ROLE_TEMPLATES = [{ id: 'developer', label: 'Developer' }, { id: 'product', label: 'Product' }, { id: 'support_lead', label: 'Support lead' }, { id: 'ops', label: 'Ops / Management' }];
export const SHARE_TARGETS = {
  group: [{ id: 'g-oncall', label: 'On-call rotation' }, { id: 'g-leads', label: 'Leads' }], role: ROLE_TEMPLATES.map((r) => ({ id: r.id, label: r.label })),
  customer: [{ id: 'c-1', label: 'Globex' }, { id: 'c-2', label: 'Initech' }],
};
export default { VIEWS, DASHBOARDS, WIDGET_TYPES, WIDGET_META, ROLE_TEMPLATES, SHARE_TARGETS };
