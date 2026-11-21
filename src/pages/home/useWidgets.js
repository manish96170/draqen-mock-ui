import { usePersistentState } from '../../store/usePersistentState.js';

export const CATALOG = [
  { id: 'priority', title: 'My open by priority', span: 1 }, { id: 'due', title: 'Due soon', span: 1 }, { id: 'sla', title: 'SLA at risk', span: 1 },
  { id: 'recent', title: 'Recently updated', span: 2 }, { id: 'visited', title: 'Recent items', span: 1 }, { id: 'views', title: 'Pinned views', span: 1 },
];
const DEFAULT = ['priority', 'due', 'sla', 'recent', 'views'];

/** Widget order/visibility persisted per browser (admin default per role would seed DEFAULT). */
export function useWidgets() {
  const [ids, setIds] = usePersistentState('home.widgets', DEFAULT);
  const move = (id, d) => setIds((l) => { const i = l.indexOf(id); const j = i + d; if (j < 0 || j >= l.length) return l; const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  return { ids, move, remove: (id) => setIds((l) => l.filter((x) => x !== id)), add: (id) => setIds((l) => [...l, id]), reset: () => setIds(DEFAULT) };
}
