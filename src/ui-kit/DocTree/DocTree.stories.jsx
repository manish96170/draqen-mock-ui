import { useState } from 'react';
import { DocTree } from './index.jsx';

const groups = [
  { id: 'a', label: 'Architecture', items: [{ id: 'a1', title: 'A01 System context', hint: 'diagrams/A01-system-context.md' }, { id: 'a2', title: 'A02 AWS deployment' }] },
  { id: 'f', label: 'Flows', items: [{ id: 'f1', title: 'FL01 Auth and session' }] },
];
export const Searchable = () => { const [q, setQ] = useState(''); return <DocTree groups={groups} query={q} onQuery={setQ} href={(i) => `#/diagram/${i.id}`} label="Diagrams" />; };
export const NoResults = () => <DocTree groups={groups} query="zzz" onQuery={() => {}} href={() => '#'} />;
