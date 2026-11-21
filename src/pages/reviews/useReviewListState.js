import { useState } from 'react';

/** View state of the Reviews list: tab, filter leaves, grouping, sorting and the draft / closed / snoozed toggles. */
export function useReviewListState() {
  const [s, set] = useState({ tab: 'review', filter: [], group: 'status', sort: 'updated', drafts: true, closed: false, snoozed: false });
  const patch = (p) => set((c) => ({ ...c, ...p }));
  return [s, patch];
}
