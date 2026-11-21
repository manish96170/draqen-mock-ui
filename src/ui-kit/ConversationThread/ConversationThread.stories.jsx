import { ConversationThread } from './index.jsx';

const at = '2026-11-17T10:00:00Z';
const messages = [
  { id: '1', kind: 'customer', author: { id: 'c1', name: 'Globex User' }, body: '<p>Export fails with a timeout.</p>', at, channel: 'email' },
  { id: '2', kind: 'internal', author: { id: 'm7', name: 'Maria' }, body: '<p>Looks like the cache layer again.</p>', at },
  { id: '3', kind: 'agent', author: { id: 'm7', name: 'Maria' }, body: '<p>We are on it, thanks for your patience.</p>', at },
  { id: '4', kind: 'system', body: 'Status changed to Pending', at },
];
export const Staff = () => <ConversationThread messages={messages} />;
export const CustomerView = () => <ConversationThread messages={messages} hideInternal hideVisible />;
export const Empty = () => <ConversationThread messages={[]} />;
