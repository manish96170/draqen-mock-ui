import { NOW } from '../prng.js';
import { TEAMS } from './people.js';
import { STATUSES } from './workflow.js';

const HOUR = 3600000;
const TRIAGE = Object.fromEntries(TEAMS.map((t) => [t.id, STATUSES.find((s) => s.workflowId === t.workflowId && s.category === 'triage')]));
const hash = (s) => { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return h >>> 0; };

/**
 * Latest triage episode per issue (F08c 5: the columns hold only the latest values), derived from the issue id so the seed random stream is untouched.
 * The generated statuses never land on Triage, so about one in six backlog issues of a workflow with a Triage status is moved there to have pending items.
 * Issues in a triage status are still pending (entered, not triaged); about half of the others passed through triage once, taking 1 hour to 5 days, with a long tail.
 */
export function addTriage(issues) {
  for (const i of issues) {
    const h = hash(i.id);
    const created = Date.parse(i.createdAt);
    const tri = TRIAGE[i.teamId];
    if (tri && i.statusCategory === 'backlog' && h % 6 === 0) { i.statusId = tri.id; i.statusCategory = 'triage'; }
    const entered = created + ((h >>> 8) % 5) * HOUR;
    if (i.statusCategory === 'triage') { i.triageEnteredAt = new Date(Math.min(NOW, entered)).toISOString(); i.triagedAt = null; continue; }
    if (h % 100 >= 55) continue;
    const span = (1 + ((h >>> 12) % 120)) * HOUR * (h % 23 === 0 ? 6 : 1);
    i.triageEnteredAt = new Date(Math.min(NOW, entered)).toISOString();
    i.triagedAt = new Date(Math.min(NOW, entered + span)).toISOString();
  }
  return issues;
}
