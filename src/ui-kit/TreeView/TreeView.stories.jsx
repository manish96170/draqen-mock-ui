import { useState } from 'react';
import { TreeView } from './index.jsx';

const base = [{ id: 'a', title: 'Handbook' }, { id: 'b', title: 'Release process', parentId: 'a' }, { id: 'c', title: 'On-call', parentId: 'a' }, { id: 'd', title: 'Design principles' }];
export const Default = () => {
  const [nodes, setNodes] = useState(base); const [sel, setSel] = useState('b');
  return <TreeView nodes={nodes} selectedId={sel} onSelect={setSel} onMove={(id, p) => setNodes((l) => l.map((n) => n.id === id ? { ...n, parentId: p } : n))} />;
};
export const ReadOnly = () => <TreeView nodes={base} selectedId="c" readOnly />;
export const Empty = () => <TreeView nodes={[]} />;
