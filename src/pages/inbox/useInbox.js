import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { entities } from '../../store/entitySlices.js';
import { NOW } from '../../data/prng.js';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { usePrefs } from '../../store/usePrefs.js';
import { buildRows, reviewHidden } from './model.js';

const A = entities.notifications.slice.actions;
const snoozed = (n) => n.snoozedUntil && Date.parse(n.snoozedUntil) > NOW;

/** Inbox state: tab / type filters / grouping + notification mutations (read, snooze, delete, unsubscribe). */
export function useInbox() {
  const dispatch = useDispatch();
  const [prefs] = usePrefs();
  const { can } = useCapabilities();
  const reviews = can('review.view') && prefs.reviewsEnabled;
  const every = useSelector(sel.notifications.selectAll);
  const all = useMemo(() => every.filter((n) => (n.prId ? reviews && !reviewHidden(n, prefs) : true)), [every, reviews, prefs]);
  const [tab, setTab] = useState('unread');
  const [types, setTypes] = useState([]);
  const [group, setGroup] = useState(true);
  const [expanded, setExpanded] = useState(() => new Set());
  const sorted = useMemo(() => all.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)), [all]);
  const counts = useMemo(() => ({ unread: sorted.filter((n) => !n.read && !snoozed(n)).length, all: sorted.filter((n) => !snoozed(n)).length, snoozed: sorted.filter(snoozed).length }), [sorted]);
  const list = useMemo(() => sorted.filter((n) => (tab === 'snoozed' ? snoozed(n) : !snoozed(n) && (tab === 'all' || !n.read)) && (!types.length || types.includes(n.type))), [sorted, tab, types]);
  const rows = useMemo(() => buildRows(list, { group, expanded }), [list, group, expanded]);
  const patch = useCallback((id, p) => dispatch(A.upsertOne({ ...all.find((n) => n.id === id), ...p })), [dispatch, all]);
  return {
    reviews, tab, setTab, types, setTypes, group, setGroup, expanded, counts, rows,
    toggleExpand: (issueId) => setExpanded((s) => { const n = new Set(s); if (n.has(issueId)) n.delete(issueId); else n.add(issueId); return n; }),
    toggleType: (id) => setTypes((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id])),
    setRead: (ids, read) => ids.forEach((id) => patch(id, { read })),
    snooze: (ids, ms) => ids.forEach((id) => patch(id, { snoozedUntil: new Date(NOW + ms).toISOString() })),
    remove: (ids) => ids.forEach((id) => dispatch(A.removeOne(id))),
    removeRead: () => all.filter((n) => n.read).forEach((n) => dispatch(A.removeOne(n.id))),
    markAllRead: () => all.filter((n) => !n.read).forEach((n) => patch(n.id, { read: true })),
    unsubscribe: (issueId) => all.filter((n) => n.issueId === issueId).forEach((n) => dispatch(A.removeOne(n.id))),
  };
}
