/** Drill-down: save a temporary view from the widget filter + clicked segment and open it. */
export function useDrill(saveView, nav, persona) {
  return (widget, leaves) => {
    const id = `tmp-${Date.now()}`;
    saveView({ id, temp: true, name: `${widget.title} (drill-down)`, entity: 'issues', scope: 'personal', ownerId: persona.memberId, favorite: false, subscribed: false, pinned: 'none', filter: leaves, query: '', grants: [], link: null,
      display: { layout: 'list', groupBy: 'none', subGroupBy: 'none', sort: 'updatedAt', density: 'compact', showSub: true, columns: ['key', 'title', 'status', 'assignee'] },
      versions: [{ id: `${id}-v1`, n: 1, by: persona.label, at: new Date().toISOString(), summary: 'Temporary view from dashboard' }] });
    nav(`/view/${id}`);
  };
}
