import { useState } from 'react';
import { IssueProperties } from './index.jsx';

const statuses = [{ id: 's1', name: 'Todo', category: 'unstarted' }, { id: 's2', name: 'Done', category: 'completed' }];
export const Basic = () => {
  const [i, setI] = useState({ statusId: 's1', priority: 2, assigneeId: null, labelIds: [], dueDate: null, estimate: 3 });
  return <div style={{ width: 300 }}><IssueProperties issue={i} statuses={statuses} members={[{ id: 'm', name: 'Ada' }]} labels={[{ id: 'l', name: 'bug', color: '#E5484D' }]}
    projects={[{ id: 'p', name: 'Billing v2' }]} onChange={(p) => setI({ ...i, ...p })} /></div>;
};
