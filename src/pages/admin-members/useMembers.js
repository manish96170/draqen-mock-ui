import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { MEMBER_EXTRAS } from '../../data/seeds/access.js';

const TYPE = { staff: 'internal', customer: 'customer', guest: 'guest' };

/** Members = store members + seeded invited/suspended/customer/guest rows, with local (mock) edits layered on top. */
export function useMembers() {
  const base = useSelector(sel.members.selectAll);
  const teams = useSelector(sel.teams.selectAll);
  const [edits, setEdits] = useState({});
  const [added, setAdded] = useState([]);
  const [removed, setRemoved] = useState(() => new Set());
  const rows = useMemo(() => {
    const all = [...base.map((m, i) => ({ ...m, status: 'active', lastActive: `${i + 1}h ago` })), ...MEMBER_EXTRAS, ...added];
    return all.filter((m) => !removed.has(m.id)).map((m) => ({ ...m, ...edits[m.id], type: TYPE[m.type] || m.type,
      teamNames: (m.teamIds || []).map((id) => teams.find((t) => t.id === id)?.name).filter(Boolean).join(', ') || (m.org || '') }));
  }, [base, teams, edits, added, removed]);
  return {
    rows, teams,
    patch: (id, p) => setEdits((e) => ({ ...e, [id]: { ...e[id], ...p } })),
    remove: (id) => setRemoved((s) => new Set(s).add(id)),
    invite: (list) => setAdded((a) => [...a, ...list.map((x, i) => ({ id: `inv-${a.length + i}`, name: x.email.split('@')[0], status: 'invited', type: 'staff', teamIds: x.teamIds, ...x }))]),
  };
}
