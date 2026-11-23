import { Q } from './questions.mjs';

const r = (rel, extra) => ({ rel, ...extra });
const dir = (d, skip) => ({ dir: d, skip });

/** Cards for steps 1-4. Fields: id, step, title, purpose, why, q, items, status? */
export const CARDS_A = [
  { id: 'plan-for-review', step: 'plan', title: 'Plan for independent review', purpose: 'The single document that explains what Draqen is, the key decisions, architecture, data model, security, features, delivery, spikes and costs.',
    why: 'It is the one file a reviewer needs to challenge the whole design; section 12 lists the questions we want attacked.', q: Q.plan, items: [r('PLAN-FOR-REVIEW.md')] },
  { id: 'review-pack', step: 'plan', title: 'Review pack', purpose: 'What to review in which order, how to report findings, and the known weak spots.',
    why: 'Defines the findings format (review-findings.md) and lists what we already know is weak.', q: Q.scope, items: [r('REVIEW-PACK.md')] },
  { id: 'handoff', step: 'plan', title: 'Hand-off and prompts', purpose: 'Where things are, state of the work, owner decisions, the AWS spike runbook and the prompts for the next and the reviewing session.',
    why: 'Shows what is done, what is running and what the next session will execute.', q: Q.plan,
    items: [r('repo/HANDOFF.md'), r('repo/NEXT-SESSION-PROMPT.md'), r('repo/GOLDFISH-REVIEW-PROMPT.md'), r('repo/README.md')] },
  { id: 'vision', step: 'plan', title: 'Vision, scope and editions', purpose: 'Goals and non-goals, feature catalogue, build phases, discovery answers and the Free/Pro/Plus/Enterprise proposal.',
    why: 'Confirms the product promise before anything is coded; some parts are marked stale.', q: Q.scope,
    items: [r('00-vision.md'), r('02-feature-catalog.md'), r('04-phases.md'), r('14-discovery-questions.md'), r('16-editions-and-plans.md'), r('README-docs-index.md')] },
  { id: 'research', step: 'plan', title: 'Benchmarks and competitors', purpose: 'What we take from Linear, Jira and others, adopt-versus-build decisions and a Linear deep dive.',
    why: 'Check that nothing table-stakes from Linear or Jira is missing or mis-scoped.', q: Q.uispec,
    items: [r('01-benchmarks.md'), r('06-competitor-analysis.md'), r('07-linear-deep-dive.md'), r('research/plane-lab.md')] },

  { id: 'mock-app', step: 'ux', title: 'The running mock', purpose: 'Fake-data clickable prototype: 91 routes, 12 personas, plan locks, keyboard model and embed modes. Open it as any persona.',
    why: 'You decide whether the UX is right before the real UI is built. The default landing is unchanged.', q: Q.mock,
    items: [{ url: '/#/', title: 'Mock app (default landing)', hint: 'Admin, Enterprise' }, { url: '/#/design-map', title: 'Design map', hint: 'every page, status, kit components used' }, { url: '/#/diagrams', title: 'Design docs index', hint: 'diagrams and specs with search' }],
    personas: true },
  { id: 'demo-tour', step: 'ux', title: 'Ten-minute demo tour', purpose: 'A scripted walk through shell, issue flow, gate prompt, plans, personas, portal, admin matrices, hidden counts, superadmin and embedding.',
    why: 'The fastest way to see every important behaviour once; each step names what to press and what to look for.', q: Q.mock, tour: true, items: [r('mock/REVIEW.md')] },
  { id: 'catalog', step: 'ux', title: 'Component catalogue', purpose: 'Every ui-kit component in every state, with the accessibility add-on (Ladle).',
    why: 'Check that the design system is consistent and complete before pages multiply.', q: Q.mock,
    items: [{ url: '/catalog/', title: 'Component catalogue (Ladle)', hint: 'static build, a11y addon' }, r('mock/COMPONENTS.md')] },
  { id: 'design-system', step: 'ux', title: 'Design system and shortcuts', purpose: 'Tokens, components, accessibility roles, keyboard shortcuts, i18n keys, page inventory and the performance budget.',
    why: 'These rules bind every UI work unit; contradictions here multiply later.', q: Q.mock,
    items: [r('design-system.md'), r('08-keyboard-shortcuts.md'), r('i18n-keys.md'), r('13-ui-pages-inventory.md'), r('review/linear-settings-parity.md', { hint: 'Linear settings, workspace and help menu parity' }), r('15-performance-budget.md')] },
  { id: 'ui-specs', step: 'ux', title: 'UI page specs', purpose: 'One spec per page group: shell, issues, planning, customers and support, dashboards, admin and more.',
    why: 'The reviewed spec behind every mock page; compare spec and mock side by side.', q: Q.uispec, items: [dir('ui')] },
  { id: 'mock-qa', step: 'ux', title: 'Mock QA reports', purpose: 'Route-by-route QA review, modern-web audit, F29 mock coverage and the mock README.',
    why: 'Shows what was tested (axe, crawl, keyboard, performance) and the known gaps.', q: Q.mock, status: 'reviewed',
    items: [r('mock/REVIEW.md'), r('mock/MODERN-WEB-AUDIT.md'), r('features/F29-mock-coverage.md'), r('mock/README.md')] },

  { id: 'diagrams-arch', step: 'arch', title: 'Architecture diagrams A01-A13', purpose: 'System context, AWS deployment, backend modules, frontend, sync and realtime, security layers, write path, tenancy, environments, plans, multi-company, portability and the browser database.',
    why: 'The pictures to attack for single points of failure and cost traps.', q: Q.arch, items: [dir('diagrams', /README|flows|jobs/)] },
  { id: 'adrs', step: 'arch', title: 'Architecture decision records 001-014', purpose: 'Database, backend language, embedding, queues, deployment, auth, rich text, authorization, i18n, API style, serverless, sync engine, multi-company tiers and portability.',
    why: 'Each ADR is a commitment; ADR-013 is still Proposed.', q: Q.adr, items: [dir('adr')] },
  { id: 'architecture-docs', step: 'arch', title: 'Architecture write-ups', purpose: 'Architecture draft, API conventions, repository layout, reuse architecture, multi-company deployment and cloud portability.',
    why: 'Long-form reasoning behind the diagrams.', q: Q.arch,
    items: [r('03-architecture.md'), r('12-api-conventions.md'), r('repo-layout.md'), r('reuse-architecture.md'), r('multi-company-deployment.md'), r('portability.md')] },

  { id: 'flows', step: 'flows', title: 'Flow diagrams FL01-FL16', purpose: 'Auth, issue lifecycle, comments, views and search, customers, service desk, rules, notifications, integrations, import, planning, docs, admin, billing, access control, company lifecycle.',
    why: 'Where race conditions and missing failure paths hide.', q: Q.flows, items: [dir('diagrams/flows', /README/)] },
  { id: 'jobs', step: 'flows', title: 'Jobs and scheduler diagrams', purpose: 'Runtime topology, 24-hour and monthly timelines, SLA, retention, rollup, cycle, digest, lifecycle and audit chains, and observability.',
    why: 'Check for runaway jobs, idempotency and what happens on DST or partial failure.', q: Q.flows, items: [dir('diagrams/jobs', /README/)] },
  { id: 'jobs-docs', step: 'flows', title: 'Jobs, schedulers and automation specs', purpose: 'The scheduler design (class W jobs, local-hour hashing) and the rules and loops model.',
    why: 'Automation counts against plan quotas and can run away; read the guard rails.', q: Q.flows, items: [r('jobs-and-schedulers.md'), r('09-automation-rules-and-loops.md'), r('diagrams/README.md'), r('diagrams/jobs/README.md'), r('diagrams/flows/README.md')] },
];
