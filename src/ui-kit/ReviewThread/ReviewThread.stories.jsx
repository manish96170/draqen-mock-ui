import { ReviewThread } from './index.jsx';

const people = { 'm-2': 'Linus Torvalds', 'm-3': 'Grace Hopper' };
const thread = { id: 't', path: 'src/ledger/reconcile.ts', line: 42, comments: [{ id: 'a', authorId: 'm-3', body: 'Guard against a missing attempt id?', at: '2026-11-17', reactions: { '👍': ['m-2'] } }, { id: 'b', authorId: 'm-2', agent: 'claude', onBehalfOf: 'm-2', body: 'Added.', at: '2026-11-17' }] };
export const Open = () => <div style={{ height: 260 }}><ReviewThread thread={thread} people={people} meId="m-2" onReply={() => {}} onReact={() => {}} onResolve={() => {}} /></div>;
export const Resolved = () => <div style={{ height: 70 }}><ReviewThread thread={{ ...thread, resolved: true }} people={people} meId="m-2" onReply={() => {}} onReact={() => {}} onResolve={() => {}} /></div>;
