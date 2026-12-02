/** Sidebar model: sections -> items, filtered by persona/plan, then customised by the user layout. */

/** @typedef {{id:string,label:string,labelKey?:string,icon:string,to:string,perm?:string,feature?:string,locked?:boolean,children?:any[]}} NavItem */

const DESIGN_DOCS = { id: 'design-docs', labelKey: 'nav.design_docs', items: [
  { id: 'diagrams', labelKey: 'nav.diagrams', icon: 'chart', to: '/diagrams' },
  { id: 'catalog', labelKey: 'nav.catalog', icon: 'code', to: '/catalog/', href: '/catalog/', external: true },
] };

export function buildSections({ teams, memberTeamIds, kind, initiatives = false }) {
  if (kind !== 'staff') {
    return [{ id: 'customer', label: '', items: [
      { id: 'my-tickets', labelKey: 'nav.my_tickets', icon: 'inbox', to: '/portal/tickets', locked: true },
      { id: 'new-ticket', labelKey: 'nav.new_ticket', icon: 'plus', to: '/portal/new' },
      { id: 'kb', labelKey: 'nav.kb', icon: 'book', to: '/portal/kb' },
    ] }, DESIGN_DOCS];
  }
  const mine = teams.filter((t) => memberTeamIds.includes(t.id));
  return [
    { id: 'personal', labelKey: 'nav.personal', items: [
      { id: 'inbox', labelKey: 'nav.inbox', icon: 'inbox', to: '/inbox', locked: true },
      { id: 'my', labelKey: 'nav.my_issues', icon: 'user', to: '/my-issues' },
      { id: 'drafts', labelKey: 'nav.drafts', icon: 'paperclip', to: '/drafts', perm: 'issue.create' },
    ] },
    { id: 'teams', labelKey: 'nav.teams', items: mine.map((t) => ({
      id: `team-${t.key}`, label: t.name, icon: 'users', to: `/team/${t.key}/issues`, color: t.color,
      children: [
        { id: `team-${t.key}-issues`, labelKey: 'nav.issues', icon: 'list', to: `/team/${t.key}/issues` },
        { id: `team-${t.key}-cycles`, labelKey: 'nav.cycles', icon: 'cycle', to: `/team/${t.key}/cycles`, feature: 'cycles' },
        { id: `team-${t.key}-projects`, labelKey: 'nav.projects', icon: 'folder', to: `/team/${t.key}/projects` },
      ],
    })) },
    { id: 'workspace', labelKey: 'nav.workspace', items: [
      { id: 'projects', labelKey: 'nav.projects', icon: 'folder', to: '/projects' },
      ...(initiatives ? [{ id: 'initiatives', labelKey: 'nav.initiatives', icon: 'flag', to: '/initiatives' }] : []),
      { id: 'views', labelKey: 'nav.views', icon: 'filter', to: '/views' },
      { id: 'customers', labelKey: 'nav.customers', icon: 'building', to: '/customers', perm: 'customers.view', feature: 'customers' },
      { id: 'dashboards', labelKey: 'nav.dashboards', icon: 'chart', to: '/dashboards', perm: 'dashboards.view', feature: 'dashboards' },
      { id: 'reviews', labelKey: 'nav.reviews', icon: 'code', to: '/reviews', perm: 'review.view', feature: 'reviews' },
      { id: 'roadmap', labelKey: 'nav.roadmap', icon: 'flag', to: '/roadmap', feature: 'roadmap' },
    ] },
    DESIGN_DOCS,
  ];
}

/** Hide what the persona may not see (customisation never grants access). Plan-locked items stay visible with a lock. */
export function filterAccess(sections, { can }) {
  const walk = (items) => items.filter((i) => can(i.perm)).map((i) => (i.children ? { ...i, children: walk(i.children) } : i));
  return sections.map((s) => ({ ...s, items: walk(s.items) })).filter((s) => s.items.length);
}

const byOrder = (order) => (a, b) => {
  const ia = order.indexOf(a.id), ib = order.indexOf(b.id);
  return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib);
};

/** Apply user layout {order, hidden, pinned}; locked items cannot be hidden. editing=true keeps hidden items visible (dimmed). */
export function applyLayout(sections, layout, editing = false) {
  const hidden = new Set(layout.hidden || []);
  const sortItems = (items) => items.toSorted(byOrder(layout.order || []))
    .filter((i) => editing || i.locked || !hidden.has(i.id))
    .map((i) => ({ ...i, hidden: hidden.has(i.id) && !i.locked, pinned: (layout.pinned || []).includes(i.id), children: i.children && sortItems(i.children) }));
  return sections.toSorted(byOrder(layout.order || [])).map((s) => ({ ...s, items: sortItems(s.items) }));
}

/** Move `id` within its sibling list by `delta`; returns the new full order list. */
export function moveItem(sections, order, id, delta) {
  const all = [];
  const collect = (items) => items.forEach((i) => { all.push(i.id); if (i.children) collect(i.children); });
  sections.forEach((s) => { all.push(s.id); collect(s.items); });
  const base = [...order.filter((x) => all.includes(x)), ...all.filter((x) => !order.includes(x))];
  let siblings = null;
  const find = (list) => { if (list.some((i) => i.id === id)) siblings = list.map((i) => i.id); else list.forEach((i) => i.children && find(i.children)); };
  find(sections); find(sections.flatMap((s) => s.items));
  if (!siblings) return base;
  const at = siblings.indexOf(id), to = at + delta;
  if (to < 0 || to >= siblings.length) return base;
  const other = siblings[to];
  const next = base.slice();
  const i = next.indexOf(id), j = next.indexOf(other);
  next[i] = other; next[j] = id;
  return next;
}

/** Replace the order of one sibling group (ids in new order) inside the full order list; returns the new full order. */
export function setSiblingOrder(sections, order, ids) {
  const all = [];
  const collect = (items) => items.forEach((i) => { all.push(i.id); if (i.children) collect(i.children); });
  sections.forEach((s) => { all.push(s.id); collect(s.items); });
  const base = [...order.filter((x) => all.includes(x)), ...all.filter((x) => !order.includes(x))];
  const slots = base.map((x, i) => (ids.includes(x) ? i : -1)).filter((i) => i >= 0);
  const next = base.slice();
  slots.forEach((slot, n) => { next[slot] = ids[n]; });
  return next;
}

export const pinnedItems = (sections, layout) => {
  const out = [];
  const walk = (items) => items.forEach((i) => { if ((layout.pinned || []).includes(i.id)) out.push(i); if (i.children) walk(i.children); });
  sections.forEach((s) => walk(s.items));
  return out;
};
