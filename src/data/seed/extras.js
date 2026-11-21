import { NOW, DAY, iso } from '../prng.js';
import { MEMBERS, CUSTOMERS } from './people.js';
import { REVIEW_NOTIFS } from '../review/notifs.js';

export function genProjectsCycles(rng) {
  const names = ['Mobile revamp', 'Billing v2', 'Platform reliability', 'Self-serve onboarding', 'Customer portal', 'Data residency'];
  const health = ['on_track', 'at_risk', 'off_track'];
  const projects = names.map((name, i) => ({
    id: `p-${i + 1}`, name, key: name.split(' ')[0].toUpperCase().slice(0, 4), teamIds: i % 2 ? ['t-eng', 't-ops'] : ['t-eng', 't-dsn'], leadId: `m-${[3, 5, 3, 5, 1, 6][i]}`,
    health: health[i % 3], progress: rng.int(5, 95), targetDate: iso(NOW + (i + 1) * 20 * DAY).slice(0, 10),
  }));
  const cycles = [-1, 0, 1].map((o, i) => ({
    id: `cy-${i + 1}`, name: `Cycle ${46 + o}`, number: 46 + o, state: o < 0 ? 'past' : o === 0 ? 'current' : 'upcoming',
    startsAt: iso(NOW + o * 14 * DAY).slice(0, 10), endsAt: iso(NOW + (o + 1) * 14 * DAY).slice(0, 10),
  }));
  return { projects, cycles };
}

export function genSupport(rng, issues) {
  const sup = issues.filter((i) => i.teamId === 't-sup');
  const tickets = Array.from({ length: 40 }, (_, i) => {
    const base = sup[i % Math.max(sup.length, 1)];
    const cust = CUSTOMERS[rng.int(0, 11)];
    const slaMins = rng.int(-120, 600);
    return { id: `tk-${i + 1}`, issueId: base?.id || null, key: `TCK-${100 + i}`, subject: base?.title || `Ticket ${i + 1}`, customerId: cust.id, contactId: cust.contacts[1].id,
      tier: cust.tier, channel: rng.pick(['email', 'portal', 'chat']), status: rng.pick(['new', 'open', 'pending', 'resolved']), priority: rng.int(1, 4),
      sla: { state: slaMins < 0 ? 'breached' : slaMins < 90 ? 'warning' : 'ok', minutesLeft: slaMins }, assigneeId: rng.pick(['m-7', 'm-8', null]), createdAt: iso(NOW - rng.int(0, 10) * DAY) };
  });
  return tickets;
}

export function genContent(rng) {
  const t = (arr, f) => arr.map((x, i) => f(x, i));
  return {
    kbArticles: t(['Getting started', 'Reset your password', 'Export your data', 'Understanding SLAs', 'Keyboard shortcuts', 'Connecting Slack', 'Webhook signatures', 'Single sign-on setup'],
      (title, i) => ({ id: `kb-${i + 1}`, title, status: i % 4 === 3 ? 'draft' : 'published', visibility: i % 2 ? 'customers' : 'public', views: rng.int(10, 900), updatedAt: iso(NOW - i * 3 * DAY) })),
    docs: t(['Engineering handbook', 'Release process', 'On-call runbook', 'Design principles', 'API conventions', 'Incident template'],
      (title, i) => ({ id: `doc-${i + 1}`, title, parentId: i > 3 ? 'doc-1' : null, teamId: ['t-eng', 't-eng', 't-ops', 't-dsn', 't-eng', 't-ops'][i], updatedAt: iso(NOW - i * DAY) })),
    notifications: Array.from({ length: 40 }, (_, i) => ({ id: `n-${i + 1}`, type: rng.pick(['mention', 'assignment', 'status_change', 'reply', 'sla_warning']), issueId: `iss-${rng.int(1, 200)}`,
      actorId: rng.pick(MEMBERS).id, read: i > 12, createdAt: iso(NOW - i * 3600000 * 5) })).concat(REVIEW_NOTIFS),
    audit: Array.from({ length: 120 }, (_, i) => ({ id: `au-${i + 1}`, actorId: rng.pick(MEMBERS).id, action: rng.pick(['issue.update', 'workflow.publish', 'member.invite', 'role.change', 'apikey.create', 'rule.update']),
      target: rng.pick(['ENG-12', 'Workflow: Software', 'noor@acme.test', 'Role: QA', 'Key ****a1', 'Rule: Auto-assign']), at: iso(NOW - i * 3600000 * 3) })),
    rules: t(['Auto-assign bugs to QA', 'Escalate breached SLA', 'Notify #eng on Urgent', 'Close stale triage'],
      (name, i) => ({ id: `rule-${i + 1}`, name, enabled: i !== 3, trigger: ['issue.created', 'sla.breached', 'priority.changed', 'schedule.daily'][i], runs: rng.int(0, 500) })),
    webhooks: t(['Slack notifier', 'Deploy tracker', 'CRM sync'], (name, i) => ({ id: `wh-${i + 1}`, name, url: `https://hooks.example.test/${i + 1}`, events: ['issue.*'], active: i !== 2, lastStatus: i === 1 ? 500 : 200 })),
    dashboards: t(['Delivery overview', 'Support health', 'Cycle burndown'], (name, i) => ({ id: `db-${i + 1}`, name, widgets: rng.int(4, 9), ownerId: 'm-5' })),
  };
}
