import { useState } from 'react';
import { SortableList } from './index.jsx';

const base = ['Triage', 'Backlog', 'Todo', 'In Progress'].map((n) => ({ id: n, n }));
export const Default = () => { const [a, setA] = useState(base); return <SortableList label="Statuses" items={a} onReorder={setA} renderItem={(i) => i.n} />; };
export const Single = () => <SortableList label="One" items={base.slice(0, 1)} onReorder={() => {}} renderItem={(i) => i.n} />;
export const Empty = () => <SortableList label="None" items={[]} onReorder={() => {}} renderItem={() => null} />;
/** Focus a row, Alt+Up / Alt+Down moves it; the new position is announced in a polite live region. */
export const KeyboardAnnounced = Default;
