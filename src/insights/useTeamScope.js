import { useMemo } from 'react';

/**
 * Scope of the burn-up and flow charts on a team issues page: all non-archived issues of the team. `extraFilter` is true as soon as a view tab, a user filter,
 * a search or a transient "See issues" chip narrows the list (F08c 4.2: the series only answers "all issues of the scope").
 */
export function useTeamScope(team, entities, { view, filter, search, see }) {
  const issues = useMemo(() => Object.values(entities).filter((i) => i && i.teamId === team?.id && !i.archivedAt), [entities, team?.id]);
  const extraFilter = (!!view && view !== 'all') || filter.length > 0 || !!search.trim() || see.length > 0;
  return useMemo(() => (team ? { kind: 'team', id: team.id, name: team.name, issues, extraFilter } : null), [team, issues, extraFilter]);
}
