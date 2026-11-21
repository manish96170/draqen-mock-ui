import { personaById } from './personas.js';
import { entitled, planFor } from './plans.js';

/** Build the CapabilityContext value for the kit from persona + plan ids. */
export function makeCapabilities(personaId, plan) {
  const p = personaById(personaId);
  return { can: (perm) => !perm || p.perms.includes(perm), entitled: (f) => entitled(plan, f), planFor };
}
