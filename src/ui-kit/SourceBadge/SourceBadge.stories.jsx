import { SourceBadge } from './index.jsx';

export const All = () => <div style={{ display: 'flex', gap: 8 }}><SourceBadge /><SourceBadge source="overridden" from="Team" /><SourceBadge source="locked" from="Workspace" /></div>;
