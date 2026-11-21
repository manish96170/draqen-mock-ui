import { useState } from 'react';
import { UpdateFeed } from './index.jsx';

const people = [{ id: 'm-1', name: 'Ada Lovelace' }];
const seed = [{ id: 'u1', authorId: 'm-1', health: 'at_risk', body: 'Scope grew after the customer review.', at: '2026-11-10T09:00:00Z' }];
export const WithComposer = () => { const [u, s] = useState(seed); return <UpdateFeed updates={u} people={people} onPost={(x) => s([{ id: String(u.length), authorId: 'm-1', at: '2026-11-18T09:00:00Z', ...x }, ...u])} />; };
export const ReadOnly = () => <UpdateFeed updates={seed} people={people} />;
export const Empty = () => <UpdateFeed updates={[]} people={people} onPost={() => {}} />;
