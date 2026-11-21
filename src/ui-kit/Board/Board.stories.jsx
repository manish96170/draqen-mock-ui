import { useState } from 'react';
import { Board } from './index.jsx';
import { IssueCard } from '../IssueCard/index.jsx';

export const Draggable = () => {
  const [items, setItems] = useState(Array.from({ length: 8 }, (_, i) => ({ id: 'i' + i, key: 'ENG-' + i, title: 'Task ' + i, col: ['a', 'b', 'c'][i % 3] })));
  const cols = ['a', 'b', 'c'].map((c) => ({ id: c, title: 'Column ' + c, items: items.filter((x) => x.col === c) }));
  return <div style={{ height: 420 }}><Board columns={cols} renderCard={(it) => <IssueCard issue={it} />} onMove={(id, to) => setItems(items.map((x) => (x.id === id ? { ...x, col: to } : x)))} /></div>;
};
