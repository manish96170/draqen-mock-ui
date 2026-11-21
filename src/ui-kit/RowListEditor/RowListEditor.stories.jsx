import { useState } from 'react';
import { RowListEditor } from './index.jsx';

export const Empty = () => { const [r, setR] = useState([]); return <RowListEditor rows={r} onChange={setR} addLabel="Add sub-issue" label="Sub-issues" />; };
export const WithRows = () => { const [r, setR] = useState([{ id: 'a', title: 'Design' }, { id: 'b', title: '' }]); return <RowListEditor rows={r} onChange={setR} addLabel="Add sub-issue" label="Sub-issues" placeholder="Title" />; };
export const AtLimit = () => <RowListEditor rows={[{ id: 'a', title: 'One' }]} max={1} onChange={() => {}} addLabel="Add" />;
