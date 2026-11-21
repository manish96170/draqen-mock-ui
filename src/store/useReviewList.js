import { useCallback } from 'react';
import { usePersistentState } from './usePersistentState.js';

const TAB = { filter: [], group: 'review_state', sub: 'none', sort: 'updated', drafts: true, closed: false, snoozed: false, fields: { repo: true, failed: true, preview: false }, collapsed: [] };
const DEFAULT = { active: 'review', order: ['review', 'created'], pinned: [], tabs: { review: { ...TAB, drafts: false }, created: { ...TAB, group: 'status' } } };
export const TAB_LABEL = { review: 'To review', created: 'Created' };

/**
 * Reviews list view state, persisted (review_preferences.tab_order and list_display): tab order, the active tab, pinned groups and one display object per tab
 * (each tab remembers its own filter, grouping, sub-grouping, sorting, show draft / closed / snoozed, extra fields and collapsed groups).
 * Returns `[state, api]`; `state.tab` is the active tab id and `state.display` its display object.
 */
export function useReviewList() {
  const [s, setS] = usePersistentState('reviews.list', DEFAULT);
  const display = s.tabs[s.active] || TAB;
  const patch = useCallback((p) => setS((c) => ({ ...c, tabs: { ...c.tabs, [c.active]: { ...(c.tabs[c.active] || TAB), ...p } } })), [setS]);
  return [{ tab: s.active, order: s.order, pinned: s.pinned, display }, {
    patch, setTab: (active) => setS((c) => ({ ...c, active })), setOrder: (order) => setS((c) => ({ ...c, order })),
    togglePin: (key) => setS((c) => ({ ...c, pinned: c.pinned.includes(key) ? c.pinned.filter((k) => k !== key) : [...c.pinned, key] })),
    toggleCollapsed: (key) => patch({ collapsed: display.collapsed.includes(key) ? display.collapsed.filter((k) => k !== key) : [...display.collapsed, key] }),
    clearFilters: () => patch({ filter: [] }),
  }];
}
