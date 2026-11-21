import { useState } from 'react';
import { Rating } from './index.jsx';

export const ReadOnly = () => <div style={{ display: 'grid', gap: 8 }}><Rating value={4.3} count={120} /><Rating value={2} /><Rating value={0} /></div>;
export const Interactive = () => { const [v, setV] = useState(3); return <Rating value={v} onChange={setV} label="Satisfaction" />; };
