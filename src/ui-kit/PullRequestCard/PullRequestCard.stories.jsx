import { PullRequestCard } from './index.jsx';

const pr = { id: 'pr-1', number: 1200, provider: 'gitlab', repo: 'acme/checkout', title: 'Test stub beginNetepayAttempt in NetepayCheckout mock', state: 'open', review: 'pending', authorId: 'm-2', agent: null, reviewers: [{ id: 'm-3', state: 'approved' }, { id: 'm-4', state: 'changes' }],
  checks: [{ id: 1, name: 'unit', state: 'failed' }], size: { add: 98, del: 27, implAdd: 28, implDel: 10 }, risk: { score: 68, level: 'High' }, stack: { index: 1, total: 3 }, previews: [{ url: 'https://pr-1.preview.acme.test', label: 'Storybook' }, { url: 'https://staging.acme.test', label: 'Staging' }], labels: ['feature', 'perf', 'security'], queue: { state: 'queued', position: 2 } };
const people = { 'm-2': 'Linus Torvalds', 'm-3': 'Grace Hopper', 'm-4': 'Margaret Hamilton' };
export const Row = () => <PullRequestCard pr={pr} people={people} terms={{ short: 'MR', prefix: '!' }} href="#/review/pr-1" issueLabel="ENG-1" />;
export const Card = () => <PullRequestCard variant="card" pr={pr} people={people} terms={{ short: 'MR', prefix: '!' }} href="#/review/pr-1" />;
export const ListWithExtraFields = () => <PullRequestCard pr={pr} people={people} terms={{ short: 'MR', prefix: '!' }} href="#/review/pr-1" fields={{ repo: true, failed: true, preview: true }} viaTeam="platform-reviewers" />;
export const SnoozedOnBehalfOfAgent = () => <PullRequestCard pr={{ ...pr, agent: { name: 'claude', model: 'claude-sonnet-5', onBehalfOf: 'm-2' }, snooze: { kind: 'comment' } }} people={people} terms={{ short: 'MR', prefix: '!' }} href="#/review/pr-1" wake="Wakes on the next comment" />;
