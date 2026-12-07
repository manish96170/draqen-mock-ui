import { makeRng, NOW, DAY, iso } from '../prng.js';
import { WORKSPACE, TEAMS, MEMBERS, LABELS, CUSTOMERS } from './people.js';
import { STATUSES, WORKFLOWS, ISSUE_TYPES } from './workflow.js';
import { genIssues } from './issues.js';
import { addLinks } from './links.js';
import { genProjectsCycles, genSupport, genContent } from './extras.js';

export const SEED_VERSION = 5;

/** Build the whole fake dataset. Deterministic for (seed, issueCount). */
export function generateSeed({ seed = 42, issueCount = 300 } = {}) {
  const rng = makeRng(seed);
  const { projects, cycles } = genProjectsCycles(rng);
  const issues = addLinks(genIssues(rng, issueCount, { projects, cycles }), cycles, seed);
  const commentable = issues.slice(0, Math.min(issues.length, 600));
  const comments = [];
  for (const is of commentable) {
    for (let k = rng.int(0, 3); k > 0; k--) {
      const internal = rng.chance(0.35);
      comments.push({ id: `cm-${comments.length + 1}`, issueId: is.id, authorId: rng.pick(MEMBERS).id, internal,
        body: `<p>${internal ? 'Internal note: checked logs, looks related to the cache layer.' : 'Thanks for the report, we are looking into this.'}</p>`,
        createdAt: iso(NOW - rng.int(0, 60) * DAY) });
    }
  }
  const attachments = commentable.filter(() => rng.chance(0.1)).map((is, i) => ({ id: `at-${i + 1}`, issueId: is.id, name: rng.pick(['screenshot.png', 'trace.har', 'report.pdf']), size: rng.int(10, 4000) * 1024, mime: 'application/octet-stream' }));
  const worklogs = Array.from({ length: 80 }, (_, i) => ({ id: `wl-${i + 1}`, issueId: `iss-${rng.int(1, Math.min(issueCount, 300))}`, memberId: rng.pick(MEMBERS).id, minutes: rng.pick([15, 30, 45, 60, 90, 120]), at: iso(NOW - rng.int(0, 30) * DAY) }));
  return {
    workspace: [WORKSPACE], teams: TEAMS, members: MEMBERS, labels: LABELS, customers: CUSTOMERS,
    issueTypes: ISSUE_TYPES, workflows: WORKFLOWS, statuses: STATUSES,
    projects, cycles, issues, comments, attachments, worklogs, tickets: genSupport(rng, issues), ...genContent(rng),
  };
}
export { NOW, DAY };
