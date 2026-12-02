import { useState } from 'react';
import { DisplayOptions } from './index.jsx';

export const Default = () => {
  const [v, setV] = useState({ groupBy: 'status', sortField: 'updatedAt', sortDir: 'desc', groupOrderDir: 'asc', completedWindow: 'all', showTriage: false, nested: 'all', showEmptyGroups: false, props: ['project', 'labels', 'due', 'assignee', 'updated'] });
  return <DisplayOptions value={v} onChange={(p) => setV({ ...v, ...p })} hiddenGroups={1} onShowHidden={() => {}} />;
};
