import { ROLE_COLS, ROLE_VALUES, OVERRIDES } from '../../data/seeds/access.js';

/** Evaluate a permission for a role label: returns the decision and the evidence chain (explicit deny wins). */
export function explain(roleLabel, atom) {
  const role = ROLE_COLS.find((r) => r.label === roleLabel);
  if (!role) return { allowed: false, chain: [{ source: 'Role', text: `No matching role "${roleLabel}"`, effect: 'none' }] };
  const cell = ROLE_VALUES[`${atom}:${role.id}`];
  const chain = [{ source: 'Workspace role', text: `${role.label} ${cell ? cell.state : 'does not set'} ${atom}${cell?.cond ? ` (condition: ${cell.cond})` : ''}`, effect: cell?.state || 'none' }];
  OVERRIDES.filter((o) => o.role === role.id && o.change.startsWith(atom)).forEach((o) => chain.push({ source: `Override on ${o.scope}`, text: `${o.target}: ${o.change}`, effect: /Deny/.test(o.change) ? 'deny' : 'allow' }));
  const denied = chain.some((c) => c.effect === 'deny');
  return { allowed: !denied && chain.some((c) => c.effect === 'allow'), chain, role };
}
