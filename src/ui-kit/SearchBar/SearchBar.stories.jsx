import { useState } from 'react';
import { SearchBar } from './index.jsx';

const FIELDS = [{ id: 'status', label: 'status', hint: 'Status' }, { id: 'assignee', label: 'assignee', hint: 'Person' }, { id: 'label', label: 'label' }];
const Demo = ({ initial = '', initialChips = [] }) => {
  const [v, setV] = useState(initial);
  const [chips, setChips] = useState(initialChips);
  return <div style={{ width: 520 }}><SearchBar value={v} onChange={setV} chips={chips} onRemoveChip={(id) => setChips(chips.filter((c) => c.id !== id))} fields={FIELDS} onAddChip={(f) => setChips([...chips, { id: f.id + chips.length, label: `@${f.label}` }])} /></div>;
};
export const Empty = () => <Demo />;
export const WithChips = () => <Demo initial="checkout" initialChips={[{ id: 'a', label: '@status: Open' }]} />;
export const Suggesting = () => <Demo initial="checkout @" />;
