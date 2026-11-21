import { useState } from 'react';
import { Picker } from './index.jsx';
import { Button } from '../Button/index.jsx';

const options = ['Backlog', 'Todo', 'In Progress', 'In Review', 'Done'].map((l) => ({ id: l, label: l }));
export const Single = () => { const [v, s] = useState('Todo'); return <Picker value={v} onChange={s} options={options} trigger={<Button>{v}</Button>} />; };
export const Multi = () => { const [v, s] = useState(['Todo']); return <Picker multi value={v} onChange={s} options={options} trigger={<Button>{v.length} selected</Button>} />; };
export const Async = () => {
  const load = (q) => new Promise((r) => setTimeout(() => r(options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()))), 300));
  const [v, s] = useState(null);
  return <Picker value={v} onChange={s} load={load} trigger={<Button>{v || 'Async search'}</Button>} />;
};
