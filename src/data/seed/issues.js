import { NOW, DAY, iso } from '../prng.js';
import { TEAMS, MEMBERS, LABELS } from './people.js';
import { STATUSES } from './workflow.js';
import { addTriage } from './triage.js';

const VERBS = ['Fix', 'Improve', 'Add', 'Refactor', 'Investigate', 'Remove', 'Migrate', 'Document', 'Optimise', 'Redesign', 'Support', 'Automate'];
const OBJECTS = ['checkout flow', 'login redirect', 'CSV export', 'webhook retries', 'sidebar layout', 'notification digest', 'search index', 'SLA timers',
  'billing page', 'dark theme contrast', 'mobile navigation', 'audit log filters', 'import wizard', 'rate limiting', 'permission matrix', 'onboarding checklist',
  'API pagination', 'keyboard shortcuts', 'attachment upload', 'workflow editor', 'dashboard widgets', 'email templates', 'SSO callback', 'board drag and drop'];
const TAILS = ['', ' on Safari', ' for large workspaces', ' after release 4.2', ' (customer reported)', ' under load', ' in embedded mode', ' with RTL languages'];

const BY_TEAM = Object.fromEntries(TEAMS.map((t) => [t.id, STATUSES.filter((s) => s.workflowId === t.workflowId)]));
const WEIGHT = { triage: 3, backlog: 18, unstarted: 18, started: 16, completed: 40, canceled: 5 };

/** Generate `n` issues (deterministic). `refs` = {projects, cycles}. */
export function genIssues(rng, n, refs) {
  const counters = {};
  const out = [];
  for (let i = 0; i < n; i++) {
    const team = rng.weighted(TEAMS, [5, 2, 3, 2]);
    const sts = BY_TEAM[team.id];
    const status = rng.weighted(sts, sts.map((s) => WEIGHT[s.category] / (s.category === 'started' ? 2 : 1)));
    const num = (counters[team.key] = (counters[team.key] || 0) + 1);
    const members = MEMBERS.filter((m) => m.teamIds.includes(team.id) && !['Viewer'].includes(m.role));
    const created = NOW - rng.int(1, 150) * DAY - rng.int(0, 86000) * 1000;
    const done = status.category === 'completed' || status.category === 'canceled';
    const projects = refs.projects.filter((p) => p.teamIds.includes(team.id));
    const parent = i > 40 && rng.chance(0.14) ? out[rng.int(0, Math.floor(i * 0.3))] : null;
    out.push({
      id: `iss-${i + 1}`, key: `${team.key}-${num}`, number: num, teamId: team.id,
      title: `${rng.pick(VERBS)} ${rng.pick(OBJECTS)}${rng.pick(TAILS)}`,
      description: '<p>Generated mock description. Steps, context and acceptance criteria go here.</p>',
      typeId: team.key === 'SUP' ? 'ty-request' : rng.weighted(['ty-task', 'ty-story', 'ty-bug', 'ty-epic', 'ty-spike', 'ty-incident', 'ty-change'], [30, 24, 28, 3, 5, 4, 6]),
      statusId: status.id, statusCategory: status.category,
      priority: rng.weighted([0, 1, 2, 3, 4], [10, 5, 20, 40, 25]),
      assigneeId: rng.chance(0.85) ? rng.pick(members).id : null, creatorId: rng.pick(members).id,
      labelIds: [...new Set(Array.from({ length: rng.int(0, 2) }, () => rng.pick(LABELS).id))],
      projectId: projects.length && rng.chance(0.5) ? rng.pick(projects).id : null,
      cycleId: !done && rng.chance(0.55) ? rng.pick(refs.cycles).id : null,
      parentId: parent && parent.teamId === team.id ? parent.id : null,
      estimate: rng.pick([null, 1, 2, 3, 5, 8]), dueDate: rng.chance(0.2) ? iso(NOW + rng.int(-10, 40) * DAY).slice(0, 10) : null,
      customerId: team.key === 'SUP' ? `c-${rng.int(1, 12)}` : null,
      resolution: status.category === 'completed' && rng.chance(0.75) ? 'Resolved via change; verified in staging.' : null,
      createdAt: iso(created), updatedAt: iso(Math.min(NOW, created + rng.int(0, 60) * DAY)),
    });
  }
  const flagship = out.find((x) => x.key === 'ENG-1');
  if (flagship) flagship.title = 'Test stub beginNetepayAttempt in NetepayCheckout mock';
  const subs = {};
  for (const x of out) if (x.parentId) { (subs[x.parentId] ||= []).push(x); }
  for (const x of out) { const s = subs[x.id] || []; x.subCount = s.length; x.subDone = s.filter((y) => y.statusCategory === 'completed').length; }
  return addTriage(out);
}
