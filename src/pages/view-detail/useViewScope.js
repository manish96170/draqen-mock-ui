import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { matchAst } from '../../store/queryEngine.js';
import { spansTeams } from '../../store/groupOptions.js';

/** The issues a saved view covers (its own filter, archived hidden, sub-issues per the display option) and whether they span several teams. */
export function useViewScope(filter, display) {
  const ent = useSelector((s) => s.issues.entities);
  const ast = useMemo(() => (filter.length ? { op: 'and', children: filter } : null), [filter]);
  const scope = useMemo(() => Object.values(ent).filter((i) => i && !i.archivedAt && (display.showSub || !i.parentId) && matchAst(i, ast)), [ent, ast, display.showSub]);
  return { scope, multiTeam: useMemo(() => spansTeams(scope), [scope]) };
}
