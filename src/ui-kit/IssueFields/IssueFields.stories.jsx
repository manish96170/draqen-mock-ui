import { useState } from 'react';
import { StatusPicker, PriorityPicker, AssigneePicker, LabelPicker } from './index.jsx';

const statuses = [{ id: 's1', name: 'Todo', category: 'unstarted' }, { id: 's2', name: 'In Progress', category: 'started' }, { id: 's3', name: 'Done', category: 'completed' }];
const members = [{ id: 'm1', name: 'Ada Lovelace' }, { id: 'm2', name: 'Grace Hopper' }];
const labels = [{ id: 'l1', name: 'bug', color: '#E5484D' }, { id: 'l2', name: 'ux', color: '#8E4EC6' }];
export const All = () => {
  const [s, setS] = useState('s1'); const [p, setP] = useState(2); const [a, setA] = useState(null); const [l, setL] = useState(['l1']);
  return <div style={{ display: 'flex', gap: 8 }}><StatusPicker statuses={statuses} value={s} onChange={setS} /><PriorityPicker value={p} onChange={setP} />
    <AssigneePicker members={members} value={a} onChange={setA} /><LabelPicker labels={labels} value={l} onChange={setL} /></div>;
};
