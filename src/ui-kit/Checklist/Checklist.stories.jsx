import { Checklist } from './index.jsx';

const items = (n) => ['Create a team', 'Invite teammates', 'Create your first issue', 'Connect Slack'].map((label, i) => ({ id: String(i), label, hint: 'Takes a minute', done: i < n, actionLabel: 'Start', onAction: () => {} }));
export const Empty = () => <Checklist title="Set up your workspace" items={items(0)} />;
export const Partial = () => <Checklist title="Set up your workspace" items={items(2)} />;
export const Complete = () => <Checklist title="Set up your workspace" items={items(4)} />;
