import { AgentBadge } from './index.jsx';

export const Default = () => <div style={{ display: 'grid', gap: 8 }}><AgentBadge agent="claude" model="claude-sonnet-5" person="Priya Nair" /><AgentBadge agent="codex" person="Priya Nair" compact /><AgentBadge agent="my-custom-bot" person="Priya Nair" /></div>;
