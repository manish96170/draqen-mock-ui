import { CommentThread } from './index.jsx';

const comments = [
  { id: '1', author: { id: 'a', name: 'Sam Reyes' }, body: '<p>Thanks for reporting, looking into it.</p>', internal: false, createdAt: '2026-11-10T10:00:00Z' },
  { id: '2', author: { id: 'b', name: 'Priya Nair' }, body: '<p>Looks like the cache layer.</p>', internal: true, createdAt: '2026-11-11T10:00:00Z' },
];
export const StaffView = () => <div style={{ width: 640 }}><CommentThread comments={comments} onSubmit={async () => {}} /></div>;
export const CustomerView = () => <div style={{ width: 640 }}><CommentThread comments={comments.slice(0, 1)} canInternal={false} onSubmit={async () => {}} /></div>;
