import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useGroupTotal } from '../../groupboard/useGroupTotal.jsx';
import { GroupBoard } from '../../groupboard/GroupBoard.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useIssueQuery } from '../../store/useIssueQuery.js';
import { parentLabels } from '../../store/groupDrop.js';
import { effectiveGroup } from '../../store/groupOptions.js';
import { useRefs } from '../../store/useRefs.js';
import { useNavigate } from '../../router/index.jsx';

/** Board layout of a saved view: columns are the first-level grouping (Status when none); Parent issue and Team are offered per F08b. */
export function ResultsBoard({ filter, display, multiTeam }) {
  const nav = useNavigate();
  const refs = useRefs();
  const ent = useSelector((s) => s.issues.entities);
  const by = effectiveGroup(display.groupBy, { layout: 'board', multiTeam }, 'status');
  const groupBy = by === 'none' ? 'status' : by;
  const parents = useMemo(() => (groupBy === 'parent' ? parentLabels(Object.values(ent).filter(Boolean), ent) : undefined), [groupBy, ent]);
  const query = useMemo(() => ({ filter: filter.length ? { op: 'and', children: filter } : null, groupBy, parents, sort: { field: display.sort, dir: 'desc' }, hideSubIssues: !display.showSub }), [filter, display, groupBy, parents]);
  const { rows } = useIssueQuery(query);
  const teamIds = useMemo(() => rows.filter((r) => r.k === 'i').map((r) => ent[r.id]?.teamId), [rows, ent]);
  const gt = useGroupTotal(teamIds);
  if (!rows.length) return <EmptyState icon="filter" title="No matches" description="Adjust the filter." />;
  return <div style={{ minHeight: 320 }}><GroupBoard renderTotal={gt.render} rows={rows} refs={refs} label={`View board by ${groupBy}`} onOpen={(id) => nav(`/issue/${ent[id].key}`)} /></div>;
}
