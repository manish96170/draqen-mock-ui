import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { SEEDS } from '../data/seeds/index.js';
import { sel } from './selectors.js';

/** Share targets for SharePanel (people, groups, roles, teams, customers). */
export function useShareTargets() {
  const members = useSelector(sel.members.selectAll); const teams = useSelector(sel.teams.selectAll); const customers = useSelector(sel.customers.selectAll);
  return useMemo(() => ({ ...SEEDS.viewsDashboards.SHARE_TARGETS, person: members.map((m) => ({ id: m.id, label: m.name })), team: teams.map((x) => ({ id: x.id, label: x.name })),
    customer: customers.map((c) => ({ id: c.id, label: c.name })) }), [members, teams, customers]);
}
