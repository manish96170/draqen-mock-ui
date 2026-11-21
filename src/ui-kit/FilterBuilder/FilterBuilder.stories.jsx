import { useState } from 'react';
import { FilterBuilder } from './index.jsx';

const fields = [
  { id: 'status', label: 'Status', options: [{ id: 'todo', label: 'Todo' }, { id: 'prog', label: 'In Progress' }, { id: 'done', label: 'Done' }] },
  { id: 'priority', label: 'Priority', options: [{ id: '1', label: 'Urgent' }, { id: '2', label: 'High' }] },
];
export const Basic = () => { const [v, s] = useState([]); return <FilterBuilder fields={fields} value={v} onChange={s} />; };
