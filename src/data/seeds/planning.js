import { makeRng, NOW, DAY, iso } from '../prng.js';

const day = (o) => iso(NOW + o * DAY).slice(0, 10);
const STATUS = ['started', 'planned', 'started', 'paused', 'started', 'backlog'];
const MS_NAMES = ['Design sign-off', 'Alpha', 'Beta', 'GA'];
const UPDATE_BODY = ['Shipped the first slice; QA found two blockers.', 'Scope grew after the customer review. Re-planning next week.', 'On track. Dependencies are unblocked.', 'Waiting on vendor API access.'];

function project(p, i, rng) {
  const start = Date.parse(p.targetDate) - (60 + i * 12) * DAY;
  const scope = Array.from({ length: 10 }, (_, k) => 20 + k * 2 + rng.int(0, 3));
  return {
    ...p, status: STATUS[i], priority: [2, 3, 1, 3, 2, 4][i], startDate: iso(start).slice(0, 10), labelIds: [`lb-${(i % 5) + 1}`, `lb-${(i % 3) + 6}`], favorite: i < 2, customerVisible: i % 2 === 0,
    orgIds: i % 2 === 0 ? [`c-${i + 1}`] : [], sharedBy: i === 5 ? 'Globex' : null, memberIds: ['m-1', p.leadId, `m-${(i % 6) + 2}`, 'm-10'].filter((v, k, a) => a.indexOf(v) === k),
    summary: `<p>${p.name} delivers the next major milestone for customers. Scope, risks and owners are tracked below.</p>`,
    roleDefaults: { 'Developer lead': p.leadId, 'Product lead': 'm-5', QA: 'm-4' },
    resources: [{ id: `r${i}1`, title: 'Product brief', url: 'https://docs.example.test/brief', kind: 'link' }, { id: `r${i}2`, title: 'Architecture.pdf', url: '#', kind: 'file' }],
    milestones: MS_NAMES.map((name, k) => ({ id: `ms-${i}-${k}`, name, target: iso(start + ((k + 1) * (Date.parse(p.targetDate) - start)) / 4).slice(0, 10), progress: Math.max(0, Math.min(100, p.progress * 1.6 - k * 38)) })),
    updates: UPDATE_BODY.slice(0, 2 + (i % 3)).map((body, k) => ({ id: `up-${i}-${k}`, authorId: p.leadId, health: ['on_track', 'at_risk', 'off_track'][(i + k) % 3], body, at: iso(NOW - (k * 9 + 2) * DAY) })),
    scope, done: scope.map((s, k) => (k < 7 ? Math.round((s * p.progress * (k + 1)) / 700) : null)),
  };
}

function cycle(c, rng) {
  const cap = { 'm-2': 10, 'm-3': 8, 'm-4': 10, 'm-6': 10, 'm-12': 8 };
  const len = 14;
  return { ...c, capacity: cap, added: rng.int(2, 7), removed: rng.int(0, 3), cooldown: 3, review: c.state === 'past' ? '<h3>What shipped</h3><ul><li>Checkout flow redesign</li></ul><h3>Carried over</h3><ul><li>Webhook retries</li></ul><h3>Learnings</h3><p>Scope creep in week two.</p>' : '',
    remaining: Array.from({ length: len }, (_, k) => 40 - Math.round(k * 2.6) + rng.int(-3, 3)), velocity: c.number };
}

/** Planning extension for projects/cycles/releases/shares (derived from the base seed; deterministic). */
export function genPlanning({ projects, cycles }) {
  const rng = makeRng(77);
  const older = [44, 45].map((n, k) => ({ id: `cy-old-${n}`, name: `Cycle ${n}`, number: n, state: 'past', startsAt: day(-14 * (3 - k)), endsAt: day(-14 * (2 - k)), synthetic: true }));
  const more = [49].map((n) => ({ id: `cy-new-${n}`, name: `Cycle ${n}`, number: n, state: 'upcoming', startsAt: day(28), endsAt: day(42), synthetic: true }));
  const velocity = { 44: 18, 45: 22, 46: 20 };
  const cyc = [...older, ...cycles, ...more].map((c) => ({ ...cycle(c, rng), velocity: velocity[c.number] || 0 }));
  const releases = projects.flatMap((p, i) => [0, 1, 2].map((k) => ({
    id: `rel-${i}-${k}`, name: `${p.key.toLowerCase()}-${i + 1}.${k}`, projectId: p.id, teamId: p.teamIds[0], slot: k, slots: 3,
    state: ['released', 'in_progress', 'planned'][k], date: day((k - 1) * 21 + i * 3), moved: [], extra: [], published: k === 0, notes: '',
  })));
  return { projects: projects.map((p, i) => project(p, i, rng)), cycles: cyc, releases, deps: [{ id: 'dep-1', from: 'p-1', to: 'p-2' }, { id: 'dep-2', from: 'p-3', to: 'p-4' }, { id: 'dep-3', from: 'p-2', to: 'p-5' }],
    shares: [{ id: 'sh-1', token: 'rdm-7f3a91', orgId: null, expires: day(30), hideFields: false, revoked: false }] };
}
